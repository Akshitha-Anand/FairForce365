import { Router, Response } from 'express';
import { Notification } from '../models/Notification';
import { protect, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/notifications — Get logged-in user's notifications
router.get('/', protect, async (req: AuthRequest, res: Response) => {
  const notifs = await Notification.find({ userId: req.user!.id }).sort({ createdAt: -1 }).limit(50);
  res.json(notifs);
});

// PATCH /api/notifications/:id/read — Mark single as read
router.patch('/:id/read', protect, async (req: AuthRequest, res: Response) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user!.id },
    { isRead: true },
    { new: true }
  );
  if (!notif) return res.status(404).json({ message: 'Not found' });
  res.json(notif);
});

// PATCH /api/notifications/read-all — Mark all as read
router.patch('/read-all', protect, async (req: AuthRequest, res: Response) => {
  await Notification.updateMany({ userId: req.user!.id }, { isRead: true });
  res.json({ message: 'All marked as read' });
});

export default router;
