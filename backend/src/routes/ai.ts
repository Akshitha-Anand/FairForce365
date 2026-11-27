import { Router, Response } from 'express';
import { Employee } from '../models/Employee';
import { Shift } from '../models/Shift';
import { LeaveRequest } from '../models/LeaveRequest';
import { ShiftSwapRequest } from '../models/ShiftSwapRequest';
import { Complaint } from '../models/Complaint';
import { protect, adminOnly, AuthRequest } from '../middleware/auth';
import { AISchedulingEngine } from '../services/aiScheduler';

const router = Router();

// POST /api/ai/allocate — Advanced Multi-Priority AI Scheduler
router.post('/allocate', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  const { startDate, endDate, priorities } = req.body;
  if (!startDate || !endDate) {
    return res.status(400).json({ message: 'startDate and endDate are required' });
  }

  try {
    const result = await AISchedulingEngine.allocateShifts(startDate, endDate, priorities);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'AI allocation failed' });
  }
});

// GET /api/ai/analytics — Full workforce analytics calculated directly from MongoDB
router.get('/analytics', protect, async (_req, res: Response) => {
  const employees = await Employee.find({ employmentStatus: 'Active' }).select('-password');
  const totalShifts = await Shift.countDocuments();
  const pendingSwaps = await ShiftSwapRequest.countDocuments({ status: 'Pending' });
  const pendingLeaves = await LeaveRequest.countDocuments({ status: 'pending' });

  const avgFairness = employees.length > 0
    ? Math.round(employees.reduce((sum, e) => sum + (e.fairnessScore?.overall || 80), 0) / employees.length)
    : 80;

  // Night shift distribution
  const nightDistribution = employees.map(e => ({
    name: e.fullName,
    count: e.nightShiftsThisMonth || 0,
    teamAverage: 0,
  }));
  const avgNight = nightDistribution.reduce((s, e) => s + e.count, 0) / (nightDistribution.length || 1);
  nightDistribution.forEach(e => { e.teamAverage = Math.round(avgNight * 10) / 10; });

  // Weekend shift distribution
  const weekendDistribution = employees.map(e => ({
    name: e.fullName,
    count: e.weekendShiftsThisMonth || 0,
    teamAverage: 0,
  }));
  const avgWeekend = weekendDistribution.reduce((s, e) => s + e.count, 0) / (weekendDistribution.length || 1);
  weekendDistribution.forEach(e => { e.teamAverage = Math.round(avgWeekend * 10) / 10; });

  // Today's shift coverage
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const todayShifts = await Shift.find({ date: { $gte: todayStart, $lte: todayEnd } });
  const morningActual = todayShifts.filter(s => s.shiftType === 'morning').length;
  const afternoonActual = todayShifts.filter(s => s.shiftType === 'afternoon').length;
  const nightActual = todayShifts.filter(s => s.shiftType === 'night').length;

  res.json({
    totalEmployees: employees.length,
    averageFairnessScore: avgFairness,
    totalShifts,
    pendingSwaps,
    pendingLeaves,
    nightShiftDistribution: nightDistribution,
    weekendShiftDistribution: weekendDistribution,
    shiftCoverage: [
      { shiftType: 'Morning', required: 5, actual: morningActual, percentage: Math.min(100, Math.round((morningActual / 5) * 100)) },
      { shiftType: 'Afternoon', required: 4, actual: afternoonActual, percentage: Math.min(100, Math.round((afternoonActual / 4) * 100)) },
      { shiftType: 'Night', required: 3, actual: nightActual, percentage: Math.min(100, Math.round((nightActual / 3) * 100)) },
    ],
  });
});

// GET /api/ai/dashboard — Real live KPI stats for HR Dashboard from MongoDB
router.get('/dashboard', protect, async (_req, res: Response) => {
  const employees = await Employee.find().select('-password');
  const activeEmployees = employees.filter(e => e.employmentStatus === 'Active');
  const onLeaveEmployees = employees.filter(e => e.employmentStatus === 'OnLeave');

  // Today's boundaries
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  // Today's shifts
  const todayShifts = await Shift.find({
    date: { $gte: todayStart, $lte: todayEnd },
    shiftType: { $ne: 'off' },
  });

  const presentToday = todayShifts.length;
  const openSwapRequests = await ShiftSwapRequest.countDocuments({ status: { $in: ['Pending', 'Accepted'] } });
  const pendingLeaves = await LeaveRequest.countDocuments({ status: 'pending' });
  const openComplaints = await Complaint.countDocuments({ status: 'open' });

  // Conflict count: approved leaves that overlap with scheduled shifts
  const approvedLeaves = await LeaveRequest.find({ status: 'approved' });
  let conflictsCount = 0;
  for (const leave of approvedLeaves) {
    const overlapping = await Shift.countDocuments({
      employee: leave.employee,
      date: { $gte: leave.startDate, $lte: leave.endDate },
      shiftType: { $ne: 'off' },
    });
    conflictsCount += overlapping;
  }

  const avgFairness = activeEmployees.length > 0
    ? Math.round(activeEmployees.reduce((sum, e) => sum + (e.fairnessScore?.overall || 80), 0) / activeEmployees.length)
    : 80;

  // Shift Distribution today
  const morningCount = todayShifts.filter(s => s.shiftType === 'morning').length;
  const afternoonCount = todayShifts.filter(s => s.shiftType === 'afternoon').length;
  const nightCount = todayShifts.filter(s => s.shiftType === 'night').length;

  // High risk employees (lowest fairness score)
  const highRisk = [...activeEmployees]
    .sort((a, b) => (a.fairnessScore?.overall || 80) - (b.fairnessScore?.overall || 80))
    .slice(0, 5);

  res.json({
    totalEmployees: employees.length,
    activeEmployees: activeEmployees.length,
    presentToday,
    onLeaveCount: onLeaveEmployees.length + pendingLeaves,
    openRequests: openSwapRequests,
    conflictsCount,
    avgFairness,
    shiftDist: [
      { name: 'Morning', value: morningCount },
      { name: 'Afternoon', value: afternoonCount },
      { name: 'Night', value: nightCount },
    ],
    shiftCoverage: [
      { shiftType: 'Morning', required: 5, actual: morningCount, percentage: Math.min(100, Math.round((morningCount / 5) * 100)) },
      { shiftType: 'Afternoon', required: 4, actual: afternoonCount, percentage: Math.min(100, Math.round((afternoonCount / 4) * 100)) },
      { shiftType: 'Night', required: 3, actual: nightCount, percentage: Math.min(100, Math.round((nightCount / 3) * 100)) },
    ],
    highRisk: highRisk.map(e => ({
      id: e._id,
      employeeId: e.employeeId,
      name: e.fullName,
      email: e.email,
      departmentName: e.department || 'General',
      fairnessScore: e.fairnessScore || { overall: 80, workloadBalance: 80, nightShiftBalance: 80, weekendBalance: 80, preferenceSatisfaction: 80 },
    })),
  });
});

export default router;
