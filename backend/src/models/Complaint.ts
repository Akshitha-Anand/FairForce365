import { Schema, model, Document, Types } from 'mongoose';

export interface IComplaint extends Document {
  employee: Types.ObjectId;
  employeeId: string;
  employeeName: string;
  departmentName: string;
  category: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  isAnonymous: boolean;
  assignedHR?: string;
  resolutionNote?: string;
  resolvedDate?: Date;
}

const ComplaintSchema = new Schema<IComplaint>(
  {
    employee: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
    employeeId: String,
    employeeName: String,
    departmentName: String,
    category: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    isAnonymous: { type: Boolean, default: false },
    assignedHR: String,
    resolutionNote: String,
    resolvedDate: Date,
  },
  { timestamps: true }
);

export const Complaint = model<IComplaint>('Complaint', ComplaintSchema);
