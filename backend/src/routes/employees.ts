import { Router, Response } from 'express';
import { Employee } from '../models/Employee';
import { protect, adminOnly, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/employees — Authenticated users (both Admin and Employees) can view active employee list
router.get('/', protect, async (_req, res: Response) => {
  const list = await Employee.find({ employmentStatus: 'Active' }).select('-password').sort({ fullName: 1 });
  res.json(list);
});

// GET /api/employees/me — logged-in user's own profile
router.get('/me', protect, async (req: AuthRequest, res: Response) => {
  const user = await Employee.findById(req.user!.id).select('-password');
  if (!user) return res.status(404).json({ message: 'Not found' });
  res.json(user);
});

// GET /api/employees/preferences/me — Get own preferences
router.get('/preferences/me', protect, async (req: AuthRequest, res: Response) => {
  const user = await Employee.findById(req.user!.id).select('preferences fairnessScore');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({
    preferences: user.preferences,
    fairnessScore: user.fairnessScore,
  });
});

// PUT /api/employees/preferences/me — Update own preferences
router.put('/preferences/me', protect, async (req: AuthRequest, res: Response) => {
  const { firstPreference, secondPreference, thirdPreference, avoidConsecutiveNights, avoidWeekends, avoidOvertime } = req.body;
  const user = await Employee.findById(req.user!.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.preferences = {
    firstPreference: firstPreference || user.preferences?.firstPreference || 'morning',
    secondPreference: secondPreference || user.preferences?.secondPreference || 'afternoon',
    thirdPreference: thirdPreference || user.preferences?.thirdPreference || 'night',
    avoidConsecutiveNights: avoidConsecutiveNights ?? user.preferences?.avoidConsecutiveNights ?? true,
    avoidWeekends: avoidWeekends ?? user.preferences?.avoidWeekends ?? false,
    avoidOvertime: avoidOvertime ?? user.preferences?.avoidOvertime ?? false,
  };

  await user.save();
  res.json({ message: 'Preferences updated successfully', preferences: user.preferences });
});

// GET /api/employees/:id — Admin get single employee
router.get('/:id', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const user = await Employee.findById(req.params.id).select('-password');
  if (!user) return res.status(404).json({ message: 'Not found' });
  res.json(user);
});

// POST /api/employees — Admin creates employee (sets email+password)
router.post('/', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const {
    employeeId, fullName, email, password,
    phone, department, departmentId, designation,
    role, joiningDate, skills,
  } = req.body;

  if (!employeeId || !fullName || !email || !password) {
    return res.status(400).json({ message: 'employeeId, fullName, email and password are required' });
  }

  const existing = await Employee.findOne({ $or: [{ email: email.toLowerCase() }, { employeeId }] });
  if (existing) return res.status(400).json({ message: 'Employee with this email or ID already exists' });

  const emp = await Employee.create({
    employeeId,
    fullName,
    email,
    password, // hashed by pre-save hook
    phone,
    department,
    departmentId,
    designation,
    role: role || 'Employee',
    joiningDate: joiningDate || new Date(),
    employmentStatus: 'Active',
    skills: skills || [],
  });

  const result = emp.toObject() as any;
  delete result.password;
  res.status(201).json(result);
});

// PUT /api/employees/:id — Admin updates employee
router.put('/:id', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const updates = { ...req.body };
  delete updates.password; // password change handled separately
  const updated = await Employee.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
  if (!updated) return res.status(404).json({ message: 'Employee not found' });
  res.json(updated);
});

// PUT /api/employees/:id/password — Admin resets employee password
router.put('/:id/password', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ message: 'Password required' });
  const emp = await Employee.findById(req.params.id);
  if (!emp) return res.status(404).json({ message: 'Not found' });
  emp.password = password; // triggers pre-save hash
  emp.markModified('password');
  await emp.save();
  res.json({ message: 'Password updated' });
});

// DELETE /api/employees/:id — Admin removes employee
router.delete('/:id', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const emp = await Employee.findByIdAndDelete(req.params.id);
  if (!emp) return res.status(404).json({ message: 'Employee not found' });
  res.json({ message: 'Employee removed' });
});

// PATCH /api/employees/:id/status — Admin deactivate/activate
router.patch('/:id/status', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const { employmentStatus } = req.body;
  const updated = await Employee.findByIdAndUpdate(
    req.params.id,
    { employmentStatus },
    { new: true }
  ).select('-password');
  if (!updated) return res.status(404).json({ message: 'Not found' });
  res.json(updated);
});

export default router;
