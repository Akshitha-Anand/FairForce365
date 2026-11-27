import { Schema, model, Document, Types } from 'mongoose';

export interface IShift extends Document {
  employee: Types.ObjectId;
  employeeId: string;
  date: Date;
  startTime: string;
  endTime: string;
  shiftType: 'morning' | 'afternoon' | 'night' | 'off';
  shiftName: string;
  location?: string;
  departmentId?: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  isAIGenerated: boolean;
  aiReason?: string;
}

const ShiftSchema = new Schema<IShift>(
  {
    employee: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
    employeeId: { type: String, required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    shiftType: { type: String, enum: ['morning', 'afternoon', 'night', 'off'], required: true },
    shiftName: { type: String, required: true },
    location: String,
    departmentId: String,
    status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled'], default: 'Scheduled' },
    isAIGenerated: { type: Boolean, default: false },
    aiReason: String,
  },
  { timestamps: true }
);

export const Shift = model<IShift>('Shift', ShiftSchema);
