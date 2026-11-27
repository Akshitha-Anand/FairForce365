import { Schema, model, Document, Types } from 'mongoose';

export type SwapStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Approved' | 'Cancelled';

export interface IShiftSwapRequest extends Document {
  requester: Types.ObjectId;
  requesterEmployeeId: string;
  requesterName: string;
  targetEmployee: Types.ObjectId;
  targetEmployeeId: string;
  targetEmployeeName: string;
  requesterShift: Types.ObjectId;
  requesterShiftDate: Date;
  requesterShiftType: string;
  targetShift: Types.ObjectId;
  targetShiftDate: Date;
  targetShiftType: string;
  reason: string;
  eligibilityChecks: { label: string; passed: boolean }[];
  status: SwapStatus;
  targetResponse?: 'Accepted' | 'Rejected';
  adminNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ShiftSwapRequestSchema = new Schema<IShiftSwapRequest>(
  {
    requester: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
    requesterEmployeeId: String,
    requesterName: String,
    targetEmployee: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
    targetEmployeeId: String,
    targetEmployeeName: String,
    requesterShift: { type: Schema.Types.ObjectId, ref: 'Shift', required: true },
    requesterShiftDate: Date,
    requesterShiftType: String,
    targetShift: { type: Schema.Types.ObjectId, ref: 'Shift', required: true },
    targetShiftDate: Date,
    targetShiftType: String,
    reason: { type: String, required: true },
    eligibilityChecks: [{ label: String, passed: Boolean }],
    status: { type: String, enum: ['Pending', 'Accepted', 'Rejected', 'Approved', 'Cancelled'], default: 'Pending' },
    targetResponse: { type: String, enum: ['Accepted', 'Rejected'] },
    adminNote: String,
  },
  { timestamps: true }
);

export const ShiftSwapRequest = model<IShiftSwapRequest>('ShiftSwapRequest', ShiftSwapRequestSchema);
