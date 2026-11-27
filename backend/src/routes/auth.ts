import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { Employee } from '../models/Employee';
dotenv.config();

const router = Router();

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// POST /api/auth/login
// Supports login with Email (any domain, e.g. @gmail.com or @fairforce365.com) or Employee ID (e.g. FF101)
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email / Employee ID and password are required' });
  }

  const rawInput = String(email).trim();
  const inputLower = rawInput.toLowerCase();
  const prefix = inputLower.includes('@') ? inputLower.split('@')[0] : inputLower;

  // 1. First priority: Exact match by email or employeeId (case-insensitive)
  let user = await Employee.findOne({
    $or: [
      { email: inputLower },
      { employeeId: { $regex: new RegExp(`^${escapeRegex(rawInput)}$`, 'i') } },
    ],
  });

  // 2. Second priority: If user entered a different email provider (e.g. entered gmail instead of fairforce365 or vice-versa),
  // match by the username prefix before '@' or employee ID
  if (!user && prefix) {
    user = await Employee.findOne({
      $or: [
        { email: { $regex: new RegExp(`^${escapeRegex(prefix)}@`, 'i') } },
        { employeeId: { $regex: new RegExp(`^${escapeRegex(prefix)}$`, 'i') } },
      ],
    });
  }

  if (!user) {
    return res.status(401).json({
      message: `No employee account found matching "${rawInput}". Please check the email or Employee ID set by HR.`,
    });
  }

  if (user.employmentStatus === 'Inactive') {
    return res.status(403).json({ message: 'Account is deactivated. Contact HR.' });
  }

  const match = await user.comparePassword(String(password).trim());
  if (!match) {
    return res.status(401).json({
      message: 'Invalid password. Please enter the exact password assigned by HR.',
    });
  }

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
      avatarUrl: user.profileImage,
    });
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
});

export default router;
