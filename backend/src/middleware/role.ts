import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

export const authorize = (allowedRoles: ('Admin' | 'Employee')[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthenticated' });
    if (!allowedRoles.includes(req.user.role as any))
      return res.status(403).json({ message: 'Insufficient permissions' });
    next();
  };
};
