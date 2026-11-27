import { Schema, model, Document } from 'mongoose';
import crypto from 'crypto';

export interface IEmployee extends Document {
  employeeId: string;
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  department?: string;
  departmentId?: string;
  designation?: string;
  role: 'Admin' | 'Employee';
  joiningDate: Date;
  employmentStatus: 'Active' | 'Inactive' | 'OnLeave';
  profileImage?: string;
  skills: string[];
  weeklyHours: number;
  nightShiftsThisMonth: number;
  weekendShiftsThisMonth: number;
  overtimeHours: number;
  fairnessScore: {
    overall: number;
    workloadBalance: number;
    nightShiftBalance: number;
    weekendBalance: number;
    preferenceSatisfaction: number;
  };
  leaveBalance: { annual: number; sick: number; personal: number };
  preferences?: {
    firstPreference: string;
    secondPreference: string;
    thirdPreference: string;
    avoidConsecutiveNights: boolean;
    avoidWeekends: boolean;
    avoidOvertime: boolean;
  };
  comparePassword(candidate: string): Promise<boolean>;
}

const EmployeeSchema = new Schema<IEmployee>(
  {
    employeeId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    phone: String,
    department: String,
    departmentId: String,
    designation: String,
    role: { type: String, enum: ['Admin', 'Employee'], default: 'Employee' },
    joiningDate: { type: Date, default: Date.now },
    employmentStatus: {
      type: String,
      enum: ['Active', 'Inactive', 'OnLeave'],
      default: 'Active',
    },
    profileImage: String,
    skills: [String],
    weeklyHours: { type: Number, default: 40 },
    nightShiftsThisMonth: { type: Number, default: 0 },
    weekendShiftsThisMonth: { type: Number, default: 0 },
    overtimeHours: { type: Number, default: 0 },
    fairnessScore: {
      overall: { type: Number, default: 80 },
      workloadBalance: { type: Number, default: 80 },
      nightShiftBalance: { type: Number, default: 80 },
      weekendBalance: { type: Number, default: 80 },
      preferenceSatisfaction: { type: Number, default: 80 },
    },
    leaveBalance: {
      annual: { type: Number, default: 15 },
      sick: { type: Number, default: 10 },
      personal: { type: Number, default: 5 },
    },
    preferences: {
      firstPreference: { type: String, default: 'morning' },
      secondPreference: { type: String, default: 'afternoon' },
      thirdPreference: { type: String, default: 'night' },
      avoidConsecutiveNights: { type: Boolean, default: false },
      avoidWeekends: { type: Boolean, default: false },
      avoidOvertime: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(plain, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

EmployeeSchema.pre('save', function (next) {
  if (!this.isModified('password')) return next();
  this.password = hashPassword(this.password);
  next();
});

EmployeeSchema.methods.comparePassword = function (candidate: string): Promise<boolean> {
  const [salt, storedHash] = this.password.split(':');
  if (!salt || !storedHash) return Promise.resolve(false);
  const hash = crypto.pbkdf2Sync(candidate, salt, 1000, 64, 'sha512').toString('hex');
  return Promise.resolve(hash === storedHash);
};

export const Employee = model<IEmployee>('Employee', EmployeeSchema);
