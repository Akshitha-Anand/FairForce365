import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus } from 'lucide-react';
import { api } from '../../services/api';
import { Button, Badge, Modal, Input, Textarea, Select, ProgressBar } from '../../components/ui';
import { getLeaveStatusBadge, formatDate, humanizeLeaveType, humanizeStatus } from '../../utils/helpers';
import toast from 'react-hot-toast';

interface LeaveForm {
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export default function EmployeeLeave() {
  const [applyOpen, setApplyOpen] = useState(false);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<LeaveForm>();

  const loadLeaves = async () => {
    try {
      setLoading(true);
      const data = await api.getMyLeaves();
      setLeaves(data);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load leaves');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const onSubmit = async (data: LeaveForm) => {
    try {
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      await api.createLeave({
        ...data,
        days: isNaN(days) || days < 1 ? 1 : days,
      });
      toast.success('Leave request submitted successfully');
      setApplyOpen(false);
      reset();
      loadLeaves();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit leave request');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">My Leave</h1>
          <p className="page-subtitle">Manage your time off, leaves, and absence requests</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setApplyOpen(true)}>
          Apply for Leave
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Annual Leave',   val: 10, max: 15, color: 'bg-blue-500' },
          { label: 'Sick Leave',     val: 6,  max: 10,  color: 'bg-amber-500' },
          { label: 'Personal Leave', val: 3,  max: 5,  color: 'bg-green-500' },
        ].map(l => (
          <div key={l.label} className="card p-5">
            <div className="flex justify-between text-sm mb-3">
              <span className="font-semibold text-slate-700">{l.label}</span>
              <span className="font-bold text-slate-900">{l.val} / {l.max} days</span>
            </div>
            <ProgressBar value={l.val} max={l.max} color={l.color} />
          </div>
        ))}
      </div>

      <div className="card overflow-hidden p-0 mt-6">
        <div className="p-4 border-b border-slate-100">
          <h3 className="section-title">Leave History</h3>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Leave Type</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Duration</th>
              <th>Status</th>
              <th>Applied On</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-8 text-slate-400">Loading leave history...</td></tr>
            ) : leaves.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 text-slate-500">No leave requests found.</td></tr>
            ) : (
              leaves.map(req => (
                <tr key={req._id}>
                  <td><Badge variant="badge-gray">{humanizeLeaveType(req.leaveType)}</Badge></td>
                  <td className="text-sm font-medium">{formatDate(req.startDate)}</td>
                  <td className="text-sm font-medium">{formatDate(req.endDate)}</td>
                  <td className="text-sm">{req.days} days</td>
                  <td><Badge variant={getLeaveStatusBadge(req.status)}>{humanizeStatus(req.status)}</Badge></td>
                  <td className="text-sm text-slate-500">{formatDate(req.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={applyOpen} onClose={() => setApplyOpen(false)} title="Apply for Leave" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select 
            label="Leave Type" 
            options={[
              { value: 'annual', label: 'Annual Leave' },
              { value: 'sick', label: 'Sick Leave' },
              { value: 'personal', label: 'Personal Leave' },
              { value: 'emergency', label: 'Emergency Leave' }
            ]}
            {...register('leaveType', { required: true })} 
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" {...register('startDate', { required: true })} />
            <Input label="End Date" type="date" {...register('endDate', { required: true })} />
          </div>
          <Textarea 
            label="Reason" 
            rows={3} 
            placeholder="Please provide a brief reason for your leave..."
            {...register('reason', { required: true })} 
          />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" type="button" onClick={() => setApplyOpen(false)}>Cancel</Button>
            <Button type="submit">Submit Request</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
