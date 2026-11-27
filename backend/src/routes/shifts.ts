import { Router, Response } from 'express';
import { Shift } from '../models/Shift';
import { Employee } from '../models/Employee';
import { protect, adminOnly, AuthRequest } from '../middleware/auth';

const router = Router();

const SHIFT_TIMES: Record<string, { start: string; end: string; name: string }> = {
  morning:   { start: '06:00', end: '14:00', name: 'Morning' },
  afternoon: { start: '14:00', end: '22:00', name: 'Afternoon' },
  night:     { start: '22:00', end: '06:00', name: 'Night' },
  off:       { start: '00:00', end: '00:00', name: 'Off' },
};

// POST /api/shifts — Admin creates a shift for an employee
router.post('/', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const { employeeMongoId, employeeId, date, shiftType, location } = req.body;
  if (!date || !shiftType) return res.status(400).json({ message: 'date and shiftType required' });

  let empDoc;
  if (employeeMongoId) empDoc = await Employee.findById(employeeMongoId);
  else if (employeeId) empDoc = await Employee.findOne({ employeeId });
  if (!empDoc) return res.status(404).json({ message: 'Employee not found' });

  const times = SHIFT_TIMES[shiftType] || SHIFT_TIMES.morning;
  const shift = await Shift.create({
    employee: empDoc._id,
    employeeId: empDoc.employeeId,
    date: new Date(date),
    startTime: times.start,
    endTime: times.end,
    shiftType,
    shiftName: times.name,
    location,
    departmentId: empDoc.departmentId,
  });
  res.status(201).json(shift);
});

// GET /api/shifts/my — Employee views own schedule (optional ?start=&end= filter)
router.get('/my', protect, async (req: AuthRequest, res: Response) => {
  const { start, end } = req.query as any;
  const filter: any = { employee: req.user!.id };
  if (start && end) filter.date = { $gte: new Date(start), $lte: new Date(end) };
  const shifts = await Shift.find(filter).sort({ date: 1 });
  res.json(shifts);
});

// GET /api/shifts — Authenticated users view shifts (optional ?employeeId=&start=&end=)
router.get('/', protect, async (req: AuthRequest, res: Response) => {
  const { employeeId, start, end } = req.query as any;
  const filter: any = {};
  if (employeeId) filter.employeeId = employeeId;
  if (start && end) filter.date = { $gte: new Date(start), $lte: new Date(end) };
  const shifts = await Shift.find(filter)
    .populate('employee', 'fullName employeeId department')
    .sort({ date: 1 });
  res.json(shifts);
});

// PUT /api/shifts/:id — Admin edits a shift
router.put('/:id', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const updates = req.body;
  if (updates.shiftType) {
    const times = SHIFT_TIMES[updates.shiftType];
    if (times) {
      updates.startTime = times.start;
      updates.endTime = times.end;
      updates.shiftName = times.name;
    }
  }
  const updated = await Shift.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!updated) return res.status(404).json({ message: 'Shift not found' });
  res.json(updated);
});

// DELETE /api/shifts/:id — Admin deletes a shift
router.delete('/:id', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  await Shift.findByIdAndDelete(req.params.id);
  res.json({ message: 'Shift removed' });
});

export default router;
