import { Router, Response } from 'express';
import { LeaveRequest } from '../models/LeaveRequest';
import { Shift } from '../models/Shift';
import { Notification } from '../models/Notification';
import { Employee } from '../models/Employee';
import { protect, adminOnly, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/leaves — Employee applies for leave
router.post('/', protect, async (req: AuthRequest, res: Response) => {
  const { leaveType, startDate, endDate, days, reason } = req.body;
  if (!leaveType || !startDate || !endDate || !days || !reason) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const emp = await Employee.findById(req.user!.id).select('-password');
  if (!emp) return res.status(404).json({ message: 'Employee not found' });

  // Check for shift conflicts during leave period
  const conflictingShiftDocs = await Shift.find({
    employee: req.user!.id,
    date: { $gte: new Date(startDate), $lte: new Date(endDate) },
    status: 'Scheduled',
  });
  const hasShiftConflict = conflictingShiftDocs.length > 0;
  const conflictingShifts = conflictingShiftDocs.map(
    s => `${new Date(s.date).toDateString()} (${s.shiftName})`
  );

  const leave = await LeaveRequest.create({
    employee: req.user!.id,
    employeeId: emp.employeeId,
    employeeName: emp.fullName,
    departmentName: emp.department,
    leaveType,
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    days,
    reason,
    hasShiftConflict,
    conflictingShifts,
  });

  res.status(201).json(leave);
});

// GET /api/leaves/my — Employee sees own leaves
router.get('/my', protect, async (req: AuthRequest, res: Response) => {
  const leaves = await LeaveRequest.find({ employee: req.user!.id }).sort({ createdAt: -1 });
  res.json(leaves);
});

// GET /api/leaves — Admin sees all leaves
router.get('/', protect, adminOnly, async (_req, res: Response) => {
  const leaves = await LeaveRequest.find()
    .populate('employee', 'fullName employeeId department')
    .sort({ createdAt: -1 });
  res.json(leaves);
});

// PATCH /api/leaves/:id/decide — Admin approves or rejects
router.patch('/:id/decide', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const { decision, reviewNote } = req.body;
  const leave = await LeaveRequest.findById(req.params.id);
  if (!leave) return res.status(404).json({ message: 'Leave request not found' });

  leave.status = decision === 'approve' ? 'approved' : 'rejected';
  leave.reviewNote = reviewNote;
  await leave.save();

  await Notification.create({
    userId: leave.employee,
    type: decision === 'approve' ? 'success' : 'warning',
    title: `Leave Request ${decision === 'approve' ? 'Approved' : 'Rejected'}`,
    message: `Your ${leave.leaveType} leave (${new Date(leave.startDate).toDateString()} – ${new Date(leave.endDate).toDateString()}) has been ${leave.status}.${reviewNote ? ' Note: ' + reviewNote : ''}`,
    link: '/employee/leave',
  });

  res.json(leave);
});

export default router;
