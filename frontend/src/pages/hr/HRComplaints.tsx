import React, { useState, useEffect, useMemo } from 'react';
import { ShieldAlert, CheckCircle, Clock } from 'lucide-react';
import { api } from '../../services/api';
import { complaints as mockComplaints } from '../../data/mockData';
import { Badge, Button, Tabs, SearchInput, Select, Modal, Avatar } from '../../components/ui';
import { getComplaintStatusBadge, getComplaintPriorityBadge, formatDate, humanizeCategory, humanizeStatus } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function HRComplaints() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('open');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [viewComplaint, setViewComplaint] = useState<any | null>(null);
  const [updating, setUpdating] = useState(false);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.getAllComplaints().catch(() => []);
      if (Array.isArray(res) && res.length > 0) {
        setComplaints(res);
      } else {
        setComplaints(mockComplaints);
      }
    } catch {
      setComplaints(mockComplaints);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      setUpdating(true);
      await api.updateComplaint(id, { status });
      toast.success(`Complaint status marked as ${humanizeStatus(status)}`);
      loadComplaints();
      if (viewComplaint && (viewComplaint._id === id || viewComplaint.id === id)) {
        setViewComplaint((prev: any) => ({ ...prev, status }));
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update complaint');
    } finally {
      setUpdating(false);
    }
  };

  const openCount = complaints.filter(c => c.status === 'open').length;
  const inProgressCount = complaints.filter(c => c.status === 'in_progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'resolved').length;
  const anonymousCount = complaints.filter(c => c.isAnonymous).length;

  const filtered = useMemo(() => complaints.filter(c => {
    if (tab !== 'anonymous' && tab !== 'all' && c.status !== tab) return false;
    if (tab === 'anonymous' && !c.isAnonymous) return false;
    if (priorityFilter !== 'all' && c.priority !== priorityFilter) return false;
    const empName = c.employeeName || c.employee?.fullName || '';
    const desc = c.description || '';
    if (search && !empName.toLowerCase().includes(search.toLowerCase()) && !desc.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [complaints, tab, search, priorityFilter]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Complaints & Concerns</h1>
          <p className="page-subtitle">{openCount} open · {inProgressCount} in progress · {anonymousCount} anonymous</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center justify-between">
        <Tabs
          tabs={[
            { id: 'open', label: 'Open', count: openCount },
            { id: 'in_progress', label: 'In Progress', count: inProgressCount },
            { id: 'resolved', label: 'Resolved', count: resolvedCount },
            { id: 'anonymous', label: 'Anonymous', count: anonymousCount },
            { id: 'all', label: 'All', count: complaints.length },
          ]}
          active={tab} onChange={setTab}
        />
        <div className="flex gap-2">
          <Select id="priority" options={[{ value: 'all', label: 'All Priorities' }, { value: 'high', label: 'High Priority' }, { value: 'medium', label: 'Medium Priority' }, { value: 'low', label: 'Low Priority' }]} value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="w-40" />
          <SearchInput value={search} onChange={setSearch} placeholder="Search complaints..." className="w-64" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-slate-400">Loading complaints...</div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500">No complaints found.</div>
        ) : (
          filtered.map(cmp => {
            const cmpId = cmp._id || cmp.id;
            const empName = cmp.isAnonymous ? 'Anonymous' : (cmp.employeeName || cmp.employee?.fullName || 'Employee');
            const cmpDate = cmp.createdAt || cmp.date || new Date();
            return (
              <div key={cmpId} className="card flex flex-col p-5 hover:border-primary-200 transition-colors cursor-pointer" onClick={() => setViewComplaint(cmp)}>
                <div className="flex items-start justify-between mb-3">
                  <Badge variant={getComplaintPriorityBadge(cmp.priority)} className="capitalize">{cmp.priority} Priority</Badge>
                  <Badge variant={getComplaintStatusBadge(cmp.status)}>{humanizeStatus(cmp.status)}</Badge>
                </div>
                <p className="text-sm font-semibold text-slate-800 mb-1">{humanizeCategory(cmp.category)}</p>
                <p className="text-sm text-slate-600 line-clamp-3 mb-4 flex-1">{cmp.description}</p>
                <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2">
                    {cmp.isAnonymous ? (
                      <><div className="h-6 w-6 rounded-full bg-slate-200 flex items-center justify-center text-slate-400 font-bold">?</div> <span>Anonymous</span></>
                    ) : (
                      <><Avatar name={empName} size="sm" /> <span className="font-medium text-slate-700">{empName}</span></>
                    )}
                  </div>
                  <span>{formatDate(cmpDate)}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {viewComplaint && (
        <Modal isOpen={!!viewComplaint} onClose={() => setViewComplaint(null)} title="Complaint Details" size="md">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 mb-0.5">Submitted By</p>
                {viewComplaint.isAnonymous ? (
                  <p className="font-semibold text-slate-700 italic">Anonymous Employee</p>
                ) : (
                  <div className="flex items-center gap-2">
                    <Avatar name={viewComplaint.employeeName || viewComplaint.employee?.fullName} size="sm" />
                    <p className="font-semibold text-slate-900">{viewComplaint.employeeName || viewComplaint.employee?.fullName} <span className="text-xs text-slate-500 font-normal">({viewComplaint.departmentName || 'Operations'})</span></p>
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400 mb-0.5">Date</p>
                <p className="text-sm font-medium text-slate-700">{formatDate(viewComplaint.createdAt || viewComplaint.date || new Date())}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg">
              <div><p className="text-xs text-slate-400 mb-1">Category</p><p className="text-sm font-semibold">{humanizeCategory(viewComplaint.category)}</p></div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Status & Priority</p>
                <div className="flex gap-2">
                  <Badge variant={getComplaintStatusBadge(viewComplaint.status)}>{humanizeStatus(viewComplaint.status)}</Badge>
                  <Badge variant={getComplaintPriorityBadge(viewComplaint.priority)} className="capitalize">{viewComplaint.priority}</Badge>
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-400 mb-1">Description</p>
              <div className="text-sm text-slate-700 bg-white border border-slate-200 p-3 rounded-lg leading-relaxed whitespace-pre-wrap">
                {viewComplaint.description}
              </div>
            </div>

            {viewComplaint.resolutionNote && (
              <div>
                <p className="text-xs text-slate-400 mb-1">Resolution Note</p>
                <div className="text-sm text-slate-700 bg-green-50 border border-green-200 p-3 rounded-lg">
                  {viewComplaint.resolutionNote}
                </div>
              </div>
            )}

            <div className="border-t pt-4 flex justify-between items-center mt-2">
              <span className="text-xs text-slate-400">ID: {viewComplaint._id || viewComplaint.id}</span>
              <div className="flex gap-2">
                {viewComplaint.status !== 'in_progress' && viewComplaint.status !== 'resolved' && (
                  <Button variant="secondary" size="sm" disabled={updating} onClick={() => handleUpdateStatus(viewComplaint._id || viewComplaint.id, 'in_progress')}>
                    Mark In Progress
                  </Button>
                )}
                {viewComplaint.status !== 'resolved' && (
                  <Button variant="success" size="sm" disabled={updating} onClick={() => handleUpdateStatus(viewComplaint._id || viewComplaint.id, 'resolved')}>
                    Resolve
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
