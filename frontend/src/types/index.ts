// ============================================================
// FairForce365 — Shared TypeScript Types
// ============================================================

// ------- Enums / Literals -------

export type UserRole = 'hr' | 'employee';
export type ShiftType = 'morning' | 'afternoon' | 'night' | 'off';
export type LeaveType = 'annual' | 'sick' | 'personal' | 'maternity' | 'paternity' | 'emergency';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';
export type RequestStatus = 'pending' | 'approved' | 'rejected';
export type ComplaintStatus = 'open' | 'in_progress' | 'resolved';
export type ComplaintPriority = 'low' | 'medium' | 'high';
export type EmployeeStatus = 'active' | 'inactive' | 'on_leave';
export type NotificationType = 'info' | 'success' | 'warning' | 'error';
export type ConstraintType = 'hard' | 'soft';

// ------- User / Auth -------

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  employeeId: string;
  avatarUrl?: string;
  department?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

// ------- Department -------

export interface Department {
  id: string;
  name: string;
  headId: string;
  employeeCount: number;
  color: string;
}

// ------- Skills -------

export interface Skill {
  id: string;
  name: string;
}

// ------- Shift -------

export interface Shift {
  id: string;
  name: string;
  type: ShiftType;
  startTime: string; // "06:00"
  endTime: string;   // "14:00"
  durationHours: number;
  departmentIds: string[];
  requiredEmployees: number;
  requiredSkills: string[];
  isActive: boolean;
  color: string;
  bgColor: string;
}

// ------- Employee -------

export interface Employee {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  departmentId: string;
  departmentName: string;
  status: EmployeeStatus;
  joinDate: string;
  avatarUrl?: string;
  skills: string[];
  currentShiftId?: string;
  currentShiftName?: string;
  weeklyHours: number;
  nightShiftsThisMonth: number;
  weekendShiftsThisMonth: number;
  overtimeHours: number;
  fairnessScore: FairnessScore;
  preferences?: ShiftPreference;
  availability?: WeeklyAvailability;
  leaveBalance: LeaveBalance;
}

// ------- Fairness -------

export interface FairnessScore {
  overall: number;
  workloadBalance: number;
  nightShiftBalance: number;
  weekendBalance: number;
  preferenceSatisfaction: number;
}

// ------- Schedule -------

export interface ScheduleEntry {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // ISO date "2026-08-10"
  shiftId: string | null;
  shiftType: ShiftType;
  shiftName: string;
  departmentId: string;
  isLeave?: boolean;
  isConflict?: boolean;
}

// ------- Leave -------

export interface LeaveBalance {
  annual: number;
  sick: number;
  personal: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  departmentName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedDate: string;
  reviewedBy?: string;
  reviewNote?: string;
  hasShiftConflict: boolean;
  conflictingShifts?: string[];
}

// ------- Shift Requests -------

export interface ShiftSwapRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  targetEmployeeId: string;
  targetEmployeeName: string;
  requesterShiftDate: string;
  requesterShiftType: ShiftType;
  targetShiftDate: string;
  targetShiftType: ShiftType;
  reason: string;
  status: RequestStatus;
  appliedDate: string;
  eligibilityChecks: EligibilityCheck[];
}

export interface ShiftChangeRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  currentShiftDate: string;
  currentShiftType: ShiftType;
  requestedShiftType: ShiftType;
  reason: string;
  status: RequestStatus;
  appliedDate: string;
  reviewNote?: string;
}

export interface EligibilityCheck {
  label: string;
  passed: boolean;
}

// ------- Preferences -------

export interface ShiftPreference {
  employeeId: string;
  firstPreference: ShiftType;
  secondPreference: ShiftType;
  thirdPreference: ShiftType;
  constraints: PreferenceConstraints;
  notes?: string;
}

export interface PreferenceConstraints {
  avoidConsecutiveNights: boolean;
  avoidWeekends: boolean;
  avoidOvertime: boolean;
  preferFixed: boolean;
  preferRotating: boolean;
}

export interface DayAvailability {
  available: boolean;
  preferred: boolean;
  unavailable: boolean;
}

export interface WeeklyAvailability {
  employeeId: string;
  monday: DayAvailability;
  tuesday: DayAvailability;
  wednesday: DayAvailability;
  thursday: DayAvailability;
  friday: DayAvailability;
  saturday: DayAvailability;
  sunday: DayAvailability;
}

// ------- Complaints -------

export type ComplaintCategory =
  | 'unfair_allocation'
  | 'too_many_nights'
  | 'too_many_weekends'
  | 'insufficient_rest'
  | 'shift_changed_without_notice'
  | 'leave_conflict'
  | 'overtime_issue'
  | 'other';

export interface Complaint {
  id: string;
  employeeId: string;
  employeeName: string;
  departmentName: string;
  category: ComplaintCategory;
  description: string;
  date: string;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  isAnonymous: boolean;
  assignedHR?: string;
  resolutionNote?: string;
  resolvedDate?: string;
}

// ------- Notifications -------

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

// ------- Analytics -------

export interface WorkforceAnalytics {
  totalEmployees: number;
  presentToday: number;
  onLeave: number;
  openRequests: number;
  conflicts: number;
  averageFairnessScore: number;
  shiftCoverage: ShiftCoverage[];
  nightShiftDistribution: EmployeeNightShiftData[];
  weekendShiftDistribution: EmployeeWeekendShiftData[];
}

export interface ShiftCoverage {
  shiftType: string;
  required: number;
  actual: number;
  percentage: number;
}

export interface EmployeeNightShiftData {
  name: string;
  count: number;
  teamAverage: number;
}

export interface EmployeeWeekendShiftData {
  name: string;
  count: number;
  teamAverage: number;
}

// ------- Scheduler -------

export interface SchedulerConfig {
  startDate: string;
  endDate: string;
  departmentId: string | 'all';
  priorities: SchedulerPriorities;
}

export interface SchedulerPriorities {
  fairness: number;        // 0-100
  preferences: number;     // 0-100
  coverage: number;        // 0-100
  workloadBalance: number; // 0-100
}

export interface AIRecommendation {
  employeeId: string;
  employeeName: string;
  date: string;
  recommendedShiftType: ShiftType;
  reasons: string[];
  fairnessImpact: number;
  confidence: number;
  constraintViolations: ConstraintViolation[];
}

export interface ConstraintViolation {
  type: ConstraintType;
  description: string;
}

// ------- Settings -------

export interface OrgSettings {
  organizationName: string;
  maxWeeklyHours: number;
  maxConsecutiveShifts: number;
  minRestHoursBetweenShifts: number;
  maxNightShiftsPerMonth: number;
  weekendShiftBalancing: boolean;
  preferenceWeight: number;
  overtimeThresholdHours: number;
}
