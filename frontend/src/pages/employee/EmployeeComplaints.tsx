import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus } from 'lucide-react';
import { api } from '../../services/api';
import { Button, Badge, Modal, Select, Textarea, Checkbox } from '../../components/ui';
import { getComplaintStatusBadge, getComplaintPriorityBadge, formatDate, humanizeCategory, humanizeStatus } from '../../utils/helpers';
import toast from 'react-hot-toast';

interface ComplaintForm { category: string; priority: string; description: string; isAnonymous: boolean; }

export default function EmployeeComplaints() {
  const [myComplaints, setMyComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset } = useForm<ComplaintForm>();

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.getMyComplaints();
      setMyComplaints(res || []);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const onSubmit = async (data: ComplaintForm) => {
    try {
      setSubmitting(true);
      await api.createComplaint(data);
      toast.success('Complaint submitted to HR successfully');
      setReportOpen(false);
      reset();
      loadComplaints();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Complaints & Feedback</h1>
          <p className="page-subtitle">Report scheduling issues or provide feedback to HR.</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setReportOpen(true)}>File a Report</Button>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="table">
          <thead>
            <tr><th>Date</th><th>Category</th><th>Description</th><th>Priority</th><th>Status</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-8 text-slate-400">Loading complaints...</td></tr>
            ) : myComplaints.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-slate-500">You haven't submitted any reports yet.</td></tr>
            ) : myComplaints.map(cmp => {
              const cmpDate = cmp.createdAt || cmp.date || new Date();
              return (
                <tr key={cmp._id || cmp.id}>
                  <td className="text-sm">{formatDate(cmpDate)}</td>
                  <td className="font-semibold text-slate-800 text-sm">{humanizeCategory(cmp.category)}</td>
                  <td><p className="text-sm text-slate-600 line-clamp-1 max-w-xs">{cmp.description}</p></td>
                  <td><Badge variant={getComplaintPriorityBadge(cmp.priority)} className="capitalize">{cmp.priority}</Badge></td>
                  <td><Badge variant={getComplaintStatusBadge(cmp.status)}>{humanizeStatus(cmp.status)}</Badge></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal isOpen={reportOpen} onClose={() => setReportOpen(false)} title="File a Report" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select 
            label="Category" 
            options={[
              { value: 'scheduling_issue', label: 'Scheduling Issue' },
              { value: 'unfairness', label: 'Unfair Allocation' },
              { value: 'harassment', label: 'Harassment/Conflict' },
              { value: 'other', label: 'Other' }
            ]}
            {...register('category', { required: true })} 
          />
          <Select 
            label="Priority" 
            options={[{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }]}
            {...register('priority', { required: true })} 
          />
          <Textarea 
            label="Description" 
            rows={4} 
            placeholder="Please describe the issue in detail..."
            {...register('description', { required: true })} 
          />
          <div className="pt-2 border-t border-slate-100">
            <Checkbox 
              label="Submit Anonymously (HR will not see your name or ID)"
              id="isAnonymous"
              {...register('isAnonymous')}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setReportOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Report'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
