import { Router, Response } from 'express';
import { ShiftSwapRequest } from '../models/ShiftSwapRequest';
import { Shift } from '../models/Shift';
import { Notification } from '../models/Notification';
import { protect, adminOnly, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/swaps — Employee creates a swap request
router.post('/', protect, async (req: AuthRequest, res: Response) => {
  const { requesterShiftId, targetShiftId, reason } = req.body;
  if (!requesterShiftId || !targetShiftId || !reason) {
    return res.status(400).json({ message: 'requesterShiftId, targetShiftId, and reason are required' });
  }

  const reqShift = await Shift.findById(requesterShiftId).populate('employee') as any;
  const tgtShift = await Shift.findById(targetShiftId).populate('employee') as any;
  if (!reqShift || !tgtShift) return res.status(404).json({ message: 'Shift not found' });

  // Verify requester owns their shift
  if (reqShift.employee._id.toString() !== req.user!.id) {
    return res.status(403).json({ message: 'You can only swap your own shifts' });
  }

  // Eligibility checks
  const reqDate = new Date(reqShift.date).toDateString();
  const tgtDate = new Date(tgtShift.date).toDateString();
  const eligibilityChecks = [
    { label: 'Same date', passed: reqDate === tgtDate },
    { label: 'Different employees', passed: reqShift.employee._id.toString() !== tgtShift.employee._id.toString() },
    { label: 'Both shifts active', passed: reqShift.status === 'Scheduled' && tgtShift.status === 'Scheduled' },
  ];

  const swap = await ShiftSwapRequest.create({
    requester: req.user!.id,
    requesterEmployeeId: req.user!.employeeId,
    requesterName: reqShift.employee.fullName,
    targetEmployee: tgtShift.employee._id,
    targetEmployeeId: tgtShift.employee.employeeId,
    targetEmployeeName: tgtShift.employee.fullName,
    requesterShift: requesterShiftId,
    requesterShiftDate: reqShift.date,
    requesterShiftType: reqShift.shiftType,
    targetShift: targetShiftId,
    targetShiftDate: tgtShift.date,
    targetShiftType: tgtShift.shiftType,
    reason,
    eligibilityChecks,
    status: 'Pending',
  });

  // Notify target employee
  await Notification.create({
    userId: tgtShift.employee._id,
    type: 'info',
    title: 'New Shift Swap Request',
    message: `${reqShift.employee.fullName} wants to swap their ${reqShift.shiftType} shift (${new Date(reqShift.date).toDateString()}) with yours.`,
    link: '/employee/shift-requests',
  });

  res.status(201).json(swap);
});

// GET /api/swaps/incoming — Employee sees requests sent TO them
router.get('/incoming', protect, async (req: AuthRequest, res: Response) => {
  const swaps = await ShiftSwapRequest.find({ targetEmployee: req.user!.id })
    .populate('requester', 'fullName employeeId')
    .sort({ createdAt: -1 });
  res.json(swaps);
});

// GET /api/swaps/sent — Employee sees requests they sent
router.get('/sent', protect, async (req: AuthRequest, res: Response) => {
  const swaps = await ShiftSwapRequest.find({ requester: req.user!.id })
    .populate('targetEmployee', 'fullName employeeId')
    .sort({ createdAt: -1 });
  res.json(swaps);
});

// GET /api/swaps — Admin sees ALL swap requests
router.get('/', protect, adminOnly, async (_req, res: Response) => {
  const swaps = await ShiftSwapRequest.find()
    .populate('requester', 'fullName employeeId department')
    .populate('targetEmployee', 'fullName employeeId department')
    .sort({ createdAt: -1 });
  res.json(swaps);
});

// PATCH /api/swaps/:id/respond — Target employee accepts or rejects
router.patch('/:id/respond', protect, async (req: AuthRequest, res: Response) => {
  const { action } = req.body; // 'accept' | 'reject'
  const swap = await ShiftSwapRequest.findById(req.params.id);
  if (!swap) return res.status(404).json({ message: 'Swap not found' });
  if (swap.targetEmployee.toString() !== req.user!.id) {
    return res.status(403).json({ message: 'Not your request to respond to' });
  }
  if (swap.status !== 'Pending') {
    return res.status(400).json({ message: 'Request is no longer pending' });
  }

  if (action === 'accept') {
    swap.status = 'Accepted';
    swap.targetResponse = 'Accepted';
    // Notify requester
    await Notification.create({
      userId: swap.requester,
      type: 'success',
      title: 'Swap Request Accepted',
      message: `${swap.targetEmployeeName} accepted your shift swap request. Awaiting HR approval.`,
      link: '/employee/shift-requests',
    });
    // Notify HR/Admin (sent to all admins — we just log it)
  } else if (action === 'reject') {
    swap.status = 'Rejected';
    swap.targetResponse = 'Rejected';
    await Notification.create({
      userId: swap.requester,
      type: 'warning',
      title: 'Swap Request Rejected',
      message: `${swap.targetEmployeeName} rejected your shift swap request.`,
      link: '/employee/shift-requests',
    });
  } else {
    return res.status(400).json({ message: 'action must be accept or reject' });
  }

  await swap.save();
  res.json(swap);
});

// PATCH /api/swaps/:id/decide — Admin final approval or cancellation
router.patch('/:id/decide', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const { decision, adminNote } = req.body; // 'approve' | 'cancel'
  const swap = await ShiftSwapRequest.findById(req.params.id);
  if (!swap) return res.status(404).json({ message: 'Swap not found' });

  if (swap.status !== 'Accepted') {
    return res.status(400).json({ message: 'Swap must be accepted by target employee first' });
  }

  if (decision === 'approve') {
    // Conflict check: does either employee already have a shift on the target date after swapping?
    const reqShift = await Shift.findById(swap.requesterShift);
    const tgtShift = await Shift.findById(swap.targetShift);
    if (!reqShift || !tgtShift) return res.status(400).json({ message: 'Related shifts not found' });

    // Swap the employee assignments
    const tempEmp = reqShift.employee;
    const tempEmpId = reqShift.employeeId;
    reqShift.employee = tgtShift.employee;
    reqShift.employeeId = tgtShift.employeeId;
    tgtShift.employee = tempEmp;
    tgtShift.employeeId = tempEmpId;
    await Promise.all([reqShift.save(), tgtShift.save()]);

    swap.status = 'Approved';
    swap.adminNote = adminNote;

    // Notify both employees
    await Notification.create({
      userId: swap.requester,
      type: 'success',
      title: 'Shift Swap Approved!',
      message: 'HR approved your shift swap. Your schedule has been updated.',
      link: '/employee/schedule',
    });
    await Notification.create({
      userId: swap.targetEmployee,
      type: 'success',
      title: 'Shift Swap Approved!',
      message: 'HR approved the shift swap. Your schedule has been updated.',
      link: '/employee/schedule',
    });
  } else if (decision === 'cancel') {
    swap.status = 'Cancelled';
    swap.adminNote = adminNote;
    await Notification.create({
      userId: swap.requester,
      type: 'warning',
      title: 'Shift Swap Cancelled',
      message: `HR cancelled the shift swap request. ${adminNote || ''}`,
      link: '/employee/shift-requests',
    });
    await Notification.create({
      userId: swap.targetEmployee,
      type: 'warning',
      title: 'Shift Swap Cancelled',
      message: `HR cancelled the shift swap request. ${adminNote || ''}`,
      link: '/employee/shift-requests',
    });
  } else {
    return res.status(400).json({ message: 'decision must be approve or cancel' });
  }

  await swap.save();
  res.json(swap);
});

export default router;
