import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { Employee } from '../models/Employee';
dotenv.config();

const router = Router();

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  const user = await Employee.findOne({ email: email.toLowerCase() });
  if (!user) return res.status(401).json({ message: 'Invalid email or password' });

  if (user.employmentStatus === 'Inactive') {
    return res.status(403).json({ message: 'Account is deactivated. Contact HR.' });
  }

  const match = await user.comparePassword(password);
  if (!match) return res.status(401).json({ message: 'Invalid email or password' });

  const token = jwt.sign(
    { id: user._id, role: user.role, employeeId: user.employeeId },
    process.env.JWT_SECRET!,
    { expiresIn: '12h' }
  );

  res.json({
    token,
    user: {
      id: user._id,
      name: user.fullName,
      email: user.email,
      role: user.role === 'Admin' ? 'hr' : 'employee',
      employeeId: user.employeeId,
      department: user.department,
      avatarUrl: user.profileImage,
    },
  });
});

// GET /api/auth/me
router.get('/me', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return res.status(401).json({ message: 'No token' });
  try {
    const token = authHeader.split(' ')[1];
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
    const user = await Employee.findById(decoded.id).select('-password');
    if (!user) return res.status(404).json({ message: 'Not found' });
    res.json({
      id: user._id,
      name: user.fullName,
      email: user.email,
      role: user.role === 'Admin' ? 'hr' : 'employee',
      employeeId: user.employeeId,
      department: user.department,
    });
  } catch {
    res.status(401).json({ message: 'Token invalid' });
  }
});

export default router;
