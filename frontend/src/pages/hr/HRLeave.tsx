import React, { useState, useEffect, useMemo } from 'react';
import { Check, X, Eye, AlertTriangle } from 'lucide-react';
import { api } from '../../services/api';
import { Button, Badge, Modal, Tabs, SearchInput, AlertBanner } from '../../components/ui';
import { getLeaveStatusBadge, formatDate, humanizeLeaveType, humanizeStatus } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function HRLeave() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [viewItem, setViewItem] = useState<any | null>(null);
  const [reviewNote, setReviewNote] = useState('');

  const loadLeaves = async () => {
    try {
      setLoading(true);
      const data = await api.getAllLeaves();
      setRequests(data);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load leaves');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const filtered = useMemo(() => requests.filter(r => {
    if (tab !== 'all' && r.status !== tab) return false;
    const name = r.employeeName || r.employee?.fullName || '';
    if (search && !name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [requests, tab, search]);

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const conflictCount = requests.filter(r => r.hasShiftConflict).length;

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      await api.decideLeave(id, action, reviewNote);
      toast.success(`Leave request ${action}d successfully`);
      setViewItem(null);
      setReviewNote('');
      loadLeaves();
    } catch (err: any) {
      toast.error(err.message || 'Action failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Leave Management</h1>
          <p className="page-subtitle">{pendingCount} requests pending · {conflictCount} conflicts detected with assigned shifts</p>
        </div>
      </div>

      {conflictCount > 0 && (
        <AlertBanner
          type="warning"
          title={`${conflictCount} leave requests have shift conflicts`}
          message="Review and resolve scheduling conflicts before approving."
        />
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <Tabs
          tabs={[
            { id: 'all', label: 'All', count: requests.length },
            { id: 'pending', label: 'Pending', count: pendingCount },
            { id: 'approved', label: 'Approved' },
            { id: 'rejected', label: 'Rejected' },
          ]}
          active={tab} onChange={setTab}
        />
        <SearchInput value={search} onChange={setSearch} placeholder="Search employee..." className="ml-auto w-56" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <table className="table">
          <thead>
            <tr>
              <th>Employee</th><th>Leave Type</th><th>Start</th><th>End</th><th>Days</th>
              <th>Conflict</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="text-center py-8 text-slate-400">Loading leave requests...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={8} className="py-12 text-center text-sm text-slate-400">No leave requests found.</td></tr>
            ) : (
              filtered.map(req => (
                <tr key={req._id}>
                  <td>
                    <div>
                      <p className="font-semibold text-slate-800">{req.employeeName || req.employee?.fullName}</p>
                      <p className="text-xs text-slate-400">{req.departmentName || req.employee?.department || 'General'}</p>
                    </div>
                  </td>
                  <td><Badge variant="badge-gray">{humanizeLeaveType(req.leaveType)}</Badge></td>
                  <td className="text-slate-600">{formatDate(req.startDate, 'MMM d')}</td>
                  <td className="text-slate-600">{formatDate(req.endDate, 'MMM d, yyyy')}</td>
                  <td className="font-semibold text-slate-800">{req.days}d</td>
                  <td>
                    {req.hasShiftConflict ? (
                      <div className="flex items-center gap-1 text-red-600">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">⚠ Conflict</span>
                      </div>
                    ) : (
                      <span className="text-xs text-green-600 font-medium">✓ Clear</span>
                    )}
                  </td>
                  <td><Badge variant={getLeaveStatusBadge(req.status)}>{humanizeStatus(req.status)}</Badge></td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setViewItem(req)} className="btn-ghost btn-sm p-1.5 rounded" aria-label="View leave">
                        <Eye className="h-4 w-4" />
                      </button>
                      {req.status === 'pending' && (
                        <>
                          <button onClick={() => handleAction(req._id, 'approve')} className="btn-ghost btn-sm p-1.5 rounded text-green-600 hover:bg-green-50" aria-label="Approve">
                            <Check className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleAction(req._id, 'reject')} className="btn-ghost btn-sm p-1.5 rounded text-red-500 hover:bg-red-50" aria-label="Reject">
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* View modal */}
      {viewItem && (
        <Modal isOpen={!!viewItem} onClose={() => setViewItem(null)} title="Leave Request Details" size="md">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-slate-400 text-xs mb-0.5">Employee</p><p className="font-semibold">{viewItem.employeeName || viewItem.employee?.fullName}</p></div>
              <div><p className="text-slate-400 text-xs mb-0.5">Department</p><p className="font-semibold">{viewItem.departmentName || viewItem.employee?.department || 'General'}</p></div>
              <div><p className="text-slate-400 text-xs mb-0.5">Leave Type</p><Badge variant="badge-gray">{humanizeLeaveType(viewItem.leaveType)}</Badge></div>
              <div><p className="text-slate-400 text-xs mb-0.5">Duration</p><p className="font-semibold">{formatDate(viewItem.startDate)} – {formatDate(viewItem.endDate)} ({viewItem.days} days)</p></div>
              <div className="col-span-2"><p className="text-slate-400 text-xs mb-0.5">Reason</p><p className="text-slate-700 bg-slate-50 p-2 rounded-lg">{viewItem.reason}</p></div>
            </div>

            {viewItem.hasShiftConflict && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-xs font-semibold text-red-700 mb-1">⚠ Shift Conflicts Detected</p>
                {viewItem.conflictingShifts?.map((s: string) => <p key={s} className="text-xs text-red-600">• {s}</p>)}
                <p className="text-xs text-red-500 mt-1">Employee is scheduled for shifts during requested leave period.</p>
              </div>
            )}

            {viewItem.status === 'pending' && (
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Review Note</label>
                <input
                  type="text"
                  placeholder="Optional review note..."
                  value={reviewNote}
                  onChange={e => setReviewNote(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            )}

            <div className="flex justify-between items-center border-t pt-4">
              <Badge variant={getLeaveStatusBadge(viewItem.status)}>{humanizeStatus(viewItem.status)}</Badge>
              {viewItem.status === 'pending' && (
                <div className="flex gap-2">
                  <Button variant="danger" size="sm" onClick={() => handleAction(viewItem._id, 'reject')}>Reject</Button>
                  <Button variant="success" size="sm" onClick={() => handleAction(viewItem._id, 'approve')}>Approve</Button>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
