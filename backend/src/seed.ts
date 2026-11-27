/**
 * Seed script: Populates MongoDB fairforce365DB with HR Admin and initial demo employees,
 * with diverse preferences and shift allocations.
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Employee } from './models/Employee';
import { AISchedulingEngine } from './services/aiScheduler';
dotenv.config();

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fairforce365DB';

const DEMO_EMPLOYEES = [
  // HR Admins
  {
    employeeId: 'FF-ADMIN-001',
    fullName: 'HR Admin',
    email: 'admin@fairforce365.com',
    password: 'Admin@123',
    role: 'Admin',
    department: 'Administration',
    departmentId: 'dept-5',
    designation: 'HR Manager',
    joiningDate: new Date('2021-01-15'),
    employmentStatus: 'Active',
    skills: ['HR Management', 'Conflict Resolution', 'Scheduling'],
    fairnessScore: { overall: 95, workloadBalance: 95, nightShiftBalance: 95, weekendBalance: 95, preferenceSatisfaction: 95 },
    preferences: { firstPreference: 'morning', secondPreference: 'afternoon', thirdPreference: 'night', avoidConsecutiveNights: true, avoidWeekends: false, avoidOvertime: true },
  },
  {
    employeeId: 'FF-5002',
    fullName: 'Geeta Rao',
    email: 'geeta.rao@fairforce365.com',
    password: 'admin123',
    role: 'Admin',
    department: 'Administration',
    departmentId: 'dept-5',
    designation: 'Senior HR Director',
    joiningDate: new Date('2020-05-10'),
    employmentStatus: 'Active',
    skills: ['HR Operations', 'People Management'],
    fairnessScore: { overall: 92, workloadBalance: 90, nightShiftBalance: 94, weekendBalance: 92, preferenceSatisfaction: 90 },
    preferences: { firstPreference: 'morning', secondPreference: 'afternoon', thirdPreference: 'night', avoidConsecutiveNights: true, avoidWeekends: false, avoidOvertime: true },
  },

  // Customer Support
  {
    employeeId: 'FF-3001',
    fullName: 'Alex Fernandez',
    email: 'alex.fernandez@fairforce365.com',
    password: 'emp123',
    role: 'Employee',
    department: 'Customer Support',
    departmentId: 'dept-3',
    designation: 'Customer Support Lead',
    joiningDate: new Date('2022-04-12'),
    employmentStatus: 'Active',
    phone: '+91-9876543201',
    skills: ['Customer Relations', 'Zendesk', 'Ticketing'],
    weeklyHours: 40,
    nightShiftsThisMonth: 1,
    weekendShiftsThisMonth: 1,
    overtimeHours: 0,
    fairnessScore: { overall: 85, workloadBalance: 88, nightShiftBalance: 84, weekendBalance: 86, preferenceSatisfaction: 82 },
    preferences: { firstPreference: 'morning', secondPreference: 'afternoon', thirdPreference: 'night', avoidConsecutiveNights: true, avoidWeekends: false, avoidOvertime: true },
  },
  {
    employeeId: 'FF-3002',
    fullName: 'Fatima Al-Hassan',
    email: 'fatima.al-hassan@fairforce365.com',
    password: 'Emp@123',
    role: 'Employee',
    department: 'Customer Support',
    departmentId: 'dept-3',
    designation: 'Support Specialist',
    joiningDate: new Date('2023-02-18'),
    employmentStatus: 'Active',
    phone: '+91-9876543202',
    skills: ['Live Chat', 'Technical Support'],
    weeklyHours: 38,
    nightShiftsThisMonth: 2,
    weekendShiftsThisMonth: 1,
    fairnessScore: { overall: 88, workloadBalance: 90, nightShiftBalance: 86, weekendBalance: 88, preferenceSatisfaction: 89 },
    preferences: { firstPreference: 'afternoon', secondPreference: 'morning', thirdPreference: 'night', avoidConsecutiveNights: true, avoidWeekends: false, avoidOvertime: false },
  },
  {
    employeeId: 'FF-2001',
    fullName: 'Rahul Sharma',
    email: 'rahul@fairforce365.com',
    password: 'Password@123',
    role: 'Employee',
    department: 'Customer Support',
    departmentId: 'dept-3',
    designation: 'Support Specialist',
    joiningDate: new Date('2023-03-01'),
    employmentStatus: 'Active',
    phone: '+91-9876543299',
    skills: ['Voice Support', 'Escalations'],
    weeklyHours: 40,
    nightShiftsThisMonth: 2,
    weekendShiftsThisMonth: 2,
    fairnessScore: { overall: 82, workloadBalance: 80, nightShiftBalance: 84, weekendBalance: 82, preferenceSatisfaction: 84 },
    preferences: { firstPreference: 'morning', secondPreference: 'afternoon', thirdPreference: 'night', avoidConsecutiveNights: true, avoidWeekends: true, avoidOvertime: false },
  },
  {
    employeeId: 'FF-2002',
    fullName: 'Priya Patel',
    email: 'priya@fairforce365.com',
    password: 'Password@123',
    role: 'Employee',
    department: 'Customer Support',
    departmentId: 'dept-3',
    designation: 'Support Associate',
    joiningDate: new Date('2023-04-10'),
    employmentStatus: 'Active',
    phone: '+91-9876543298',
    skills: ['Helpdesk', 'Zendesk'],
    weeklyHours: 40,
    nightShiftsThisMonth: 3,
    weekendShiftsThisMonth: 1,
    fairnessScore: { overall: 80, workloadBalance: 82, nightShiftBalance: 78, weekendBalance: 80, preferenceSatisfaction: 81 },
    preferences: { firstPreference: 'afternoon', secondPreference: 'night', thirdPreference: 'morning', avoidConsecutiveNights: false, avoidWeekends: false, avoidOvertime: false },
  },

  // Engineering
  {
    employeeId: 'FF-1001',
    fullName: 'Arjun Mehta',
    email: 'arjun.mehta@fairforce365.com',
    password: 'Emp@123',
    role: 'Employee',
    department: 'Engineering',
    departmentId: 'dept-1',
    designation: 'Senior Engineer',
    joiningDate: new Date('2022-03-15'),
    employmentStatus: 'Active',
    phone: '+91-9876543210',
    skills: ['React', 'Node.js', 'PostgreSQL'],
    weeklyHours: 44,
    nightShiftsThisMonth: 2,
    weekendShiftsThisMonth: 2,
    fairnessScore: { overall: 78, workloadBalance: 75, nightShiftBalance: 80, weekendBalance: 78, preferenceSatisfaction: 80 },
    preferences: { firstPreference: 'morning', secondPreference: 'afternoon', thirdPreference: 'night', avoidConsecutiveNights: true, avoidWeekends: false, avoidOvertime: false },
  },
  {
    employeeId: 'FF-1002',
    fullName: 'Priya Sharma',
    email: 'priya.sharma@fairforce365.com',
    password: 'Emp@123',
    role: 'Employee',
    department: 'Engineering',
    departmentId: 'dept-1',
    designation: 'Software Engineer',
    joiningDate: new Date('2023-01-10'),
    employmentStatus: 'Active',
    phone: '+91-9876543211',
    skills: ['React', 'TypeScript'],
    weeklyHours: 40,
    nightShiftsThisMonth: 1,
    weekendShiftsThisMonth: 1,
    fairnessScore: { overall: 90, workloadBalance: 92, nightShiftBalance: 94, weekendBalance: 91, preferenceSatisfaction: 83 },
    preferences: { firstPreference: 'morning', secondPreference: 'afternoon', thirdPreference: 'night', avoidConsecutiveNights: true, avoidWeekends: true, avoidOvertime: true },
  },
  {
    employeeId: 'FF-1003',
    fullName: 'Rahul Nair',
    email: 'rahul.nair@fairforce365.com',
    password: 'Emp@123',
    role: 'Employee',
    department: 'Engineering',
    departmentId: 'dept-1',
    designation: 'DevOps Engineer',
    joiningDate: new Date('2021-07-20'),
    employmentStatus: 'Active',
    phone: '+91-9876543212',
    skills: ['Docker', 'Kubernetes', 'AWS'],
    weeklyHours: 45,
    nightShiftsThisMonth: 5,
    weekendShiftsThisMonth: 2,
    fairnessScore: { overall: 72, workloadBalance: 70, nightShiftBalance: 68, weekendBalance: 74, preferenceSatisfaction: 76 },
    preferences: { firstPreference: 'night', secondPreference: 'afternoon', thirdPreference: 'morning', avoidConsecutiveNights: false, avoidWeekends: true, avoidOvertime: false },
  },
  {
    employeeId: 'FF-1004',
    fullName: 'Sneha Patel',
    email: 'sneha.patel@fairforce365.com',
    password: 'Emp@123',
    role: 'Employee',
    department: 'Engineering',
    departmentId: 'dept-1',
    designation: 'QA Engineer',
    joiningDate: new Date('2023-06-01'),
    employmentStatus: 'Active',
    phone: '+91-9876543213',
    skills: ['Selenium', 'Jest', 'Cypress'],
    weeklyHours: 40,
    nightShiftsThisMonth: 1,
    weekendShiftsThisMonth: 1,
    fairnessScore: { overall: 85, workloadBalance: 88, nightShiftBalance: 80, weekendBalance: 87, preferenceSatisfaction: 85 },
    preferences: { firstPreference: 'afternoon', secondPreference: 'morning', thirdPreference: 'night', avoidConsecutiveNights: true, avoidWeekends: false, avoidOvertime: false },
  },

  // Operations
  {
    employeeId: 'FF-2003',
    fullName: 'Suresh Kumar',
    email: 'suresh.kumar@fairforce365.com',
    password: 'Emp@123',
    role: 'Employee',
    department: 'Operations',
    departmentId: 'dept-2',
    designation: 'Operations Manager',
    joiningDate: new Date('2020-02-01'),
    employmentStatus: 'Active',
    phone: '+91-9876543218',
    skills: ['Operations Management', 'Lean', 'Six Sigma'],
    weeklyHours: 42,
    nightShiftsThisMonth: 2,
    weekendShiftsThisMonth: 2,
    fairnessScore: { overall: 82, workloadBalance: 78, nightShiftBalance: 88, weekendBalance: 83, preferenceSatisfaction: 79 },
    preferences: { firstPreference: 'morning', secondPreference: 'afternoon', thirdPreference: 'night', avoidConsecutiveNights: true, avoidWeekends: false, avoidOvertime: false },
  },
  {
    employeeId: 'FF-2004',
    fullName: 'Meera Pillai',
    email: 'meera.pillai@fairforce365.com',
    password: 'Emp@123',
    role: 'Employee',
    department: 'Operations',
    departmentId: 'dept-2',
    designation: 'Operations Analyst',
    joiningDate: new Date('2023-03-20'),
    employmentStatus: 'Active',
    phone: '+91-9876543219',
    skills: ['Excel', 'Power BI', 'Process Improvement'],
    weeklyHours: 40,
    nightShiftsThisMonth: 1,
    weekendShiftsThisMonth: 1,
    fairnessScore: { overall: 86, workloadBalance: 85, nightShiftBalance: 88, weekendBalance: 86, preferenceSatisfaction: 85 },
    preferences: { firstPreference: 'afternoon', secondPreference: 'morning', thirdPreference: 'night', avoidConsecutiveNights: true, avoidWeekends: false, avoidOvertime: false },
  },

  // Security
  {
    employeeId: 'FF-4001',
    fullName: 'Vikram Singh',
    email: 'vikram.singh@fairforce365.com',
    password: 'Emp@123',
    role: 'Employee',
    department: 'Security',
    departmentId: 'dept-4',
    designation: 'Chief Security Officer',
    joiningDate: new Date('2021-04-10'),
    employmentStatus: 'Active',
    phone: '+91-9876543220',
    skills: ['Surveillance', 'Risk Assessment', 'Access Control'],
    weeklyHours: 44,
    nightShiftsThisMonth: 5,
    weekendShiftsThisMonth: 3,
    fairnessScore: { overall: 75, workloadBalance: 72, nightShiftBalance: 70, weekendBalance: 78, preferenceSatisfaction: 80 },
    preferences: { firstPreference: 'night', secondPreference: 'afternoon', thirdPreference: 'morning', avoidConsecutiveNights: false, avoidWeekends: false, avoidOvertime: false },
  },
  {
    employeeId: 'FF-4002',
    fullName: 'Ananya Roy',
    email: 'ananya.roy@fairforce365.com',
    password: 'Emp@123',
    role: 'Employee',
    department: 'Security',
    departmentId: 'dept-4',
    designation: 'Security Supervisor',
    joiningDate: new Date('2022-08-15'),
    employmentStatus: 'Active',
    phone: '+91-9876543221',
    skills: ['Incident Response', 'CCTV Monitoring'],
    weeklyHours: 40,
    nightShiftsThisMonth: 4,
    weekendShiftsThisMonth: 2,
    fairnessScore: { overall: 80, workloadBalance: 82, nightShiftBalance: 78, weekendBalance: 80, preferenceSatisfaction: 80 },
    preferences: { firstPreference: 'night', secondPreference: 'afternoon', thirdPreference: 'morning', avoidConsecutiveNights: false, avoidWeekends: false, avoidOvertime: false },
  },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log(`Connected to MongoDB at ${MONGO_URI}`);

  for (const data of DEMO_EMPLOYEES) {
    const existing = await Employee.findOne({
      $or: [{ email: data.email.toLowerCase() }, { employeeId: data.employeeId }],
    });
    if (!existing) {
      await Employee.create(data);
      console.log(`+ Created: ${data.fullName} (${data.email}) [Pref: ${data.preferences?.firstPreference}]`);
    } else {
      // Update preferences and department info
      existing.preferences = data.preferences as any;
      existing.department = data.department;
      existing.departmentId = data.departmentId;
      existing.designation = data.designation;
      await existing.save();
      console.log(`~ Updated preferences for: ${data.fullName} (${data.email}) [Pref: ${data.preferences?.firstPreference}]`);
    }
  }

  const count = await Employee.countDocuments();
  console.log(`\n✅ Database seeding & preference updates complete. Total employees: ${count}`);

  // Automatically run AI Shift Allocation for current week (Monday to Sunday)
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  const startStr = monday.toISOString().split('T')[0];
  const endStr = sunday.toISOString().split('T')[0];
  console.log(`\n🤖 Running FairForce AI Scheduling Engine for ${startStr} to ${endStr}...`);
  const alloc = await AISchedulingEngine.allocateShifts(startStr, endStr);
  console.log(`✅ ${alloc.message}`);

  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
