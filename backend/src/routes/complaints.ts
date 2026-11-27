import { Router, Response } from 'express';
import { Complaint } from '../models/Complaint';
import { Employee } from '../models/Employee';
import { protect, adminOnly, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/complaints — Employee submits complaint
router.post('/', protect, async (req: AuthRequest, res: Response) => {
  const { category, description, priority, isAnonymous } = req.body;
  if (!category || !description) return res.status(400).json({ message: 'category and description are required' });

  const emp = await Employee.findById(req.user!.id).select('-password');
  if (!emp) return res.status(404).json({ message: 'Not found' });

  const complaint = await Complaint.create({
    employee: req.user!.id,
    employeeId: emp.employeeId,
    employeeName: isAnonymous ? 'Anonymous' : emp.fullName,
    departmentName: isAnonymous ? 'Unknown' : emp.department,
    category,
    description,
    priority: priority || 'medium',
    isAnonymous: !!isAnonymous,
  });
  res.status(201).json(complaint);
});

// GET /api/complaints/my — Employee sees own
router.get('/my', protect, async (req: AuthRequest, res: Response) => {
  const list = await Complaint.find({ employee: req.user!.id }).sort({ createdAt: -1 });
  res.json(list);
});

// GET /api/complaints — Admin sees all
router.get('/', protect, adminOnly, async (_req, res: Response) => {
  const list = await Complaint.find().populate('employee', 'fullName employeeId').sort({ createdAt: -1 });
  res.json(list);
});

// PATCH /api/complaints/:id — Admin updates status/note
router.patch('/:id', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const { status, resolutionNote, assignedHR } = req.body;
  const updates: any = {};
  if (status) updates.status = status;
  if (resolutionNote) updates.resolutionNote = resolutionNote;
  if (assignedHR) updates.assignedHR = assignedHR;
  if (status === 'resolved') updates.resolvedDate = new Date();

  const updated = await Complaint.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!updated) return res.status(404).json({ message: 'Complaint not found' });
  res.json(updated);
});

export default router;
