import { Schema, model, Document, Types } from 'mongoose';

export interface ILeaveRequest extends Document {
  employee: Types.ObjectId;
  employeeId: string;
  employeeName: string;
  departmentName: string;
  leaveType: string;
  startDate: Date;
  endDate: Date;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  hasShiftConflict: boolean;
  conflictingShifts: string[];
  reviewNote?: string;
  reviewedBy?: string;
}

const LeaveRequestSchema = new Schema<ILeaveRequest>(
  {
    employee: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
    employeeId: String,
    employeeName: String,
    departmentName: String,
    leaveType: { type: String, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    days: { type: Number, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    hasShiftConflict: { type: Boolean, default: false },
    conflictingShifts: [String],
    reviewNote: String,
    reviewedBy: String,
  },
  { timestamps: true }
);

export const LeaveRequest = model<ILeaveRequest>('LeaveRequest', LeaveRequestSchema);
