import React, { useState, useEffect } from 'react';
import { Check, X, Eye } from 'lucide-react';
import { api } from '../../services/api';
import { Button, Badge, Modal } from '../../components/ui';
import { getRequestStatusBadge, getShiftBadgeClass, formatDate, humanizeStatus } from '../../utils/helpers';
import type { ShiftType } from '../../types';
import toast from 'react-hot-toast';

export default function HRShiftRequests() {
  const [swaps, setSwaps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewSwap, setViewSwap] = useState<any | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadSwaps = async () => {
    try {
      setLoading(true);
      const data = await api.getAllSwaps();
      setSwaps(data);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load swap requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSwaps();
  }, []);

  const handleDecide = async (id: string, decision: 'approve' | 'cancel') => {
    setSubmitting(true);
    try {
      await api.decideSwap(id, decision, adminNote);
      toast.success(`Shift swap ${decision === 'approve' ? 'approved' : 'cancelled'}`);
      setViewSwap(null);
      setAdminNote('');
      loadSwaps();
    } catch (err: any) {
      toast.error(err.message || 'Action failed');
    } finally {
      setSubmitting(false);
    }
  };

  const pendingCount = swaps.filter(s => s.status === 'Pending' || s.status === 'Accepted').length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Shift Requests</h1>
        <p className="page-subtitle">{pendingCount} requests in progress / awaiting final approval</p>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="table">
          <thead>
            <tr>
              <th>Requester</th>
              <th>Their Shift</th>
              <th>↔</th>
              <th>Target Employee</th>
              <th>Their Shift</th>
              <th>Reason</th>
              <th>Colleague Status</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} className="text-center py-8 text-slate-400">Loading requests...</td></tr>
            ) : swaps.length === 0 ? (
              <tr><td colSpan={9} className="text-center py-8 text-slate-500">No shift swap requests found.</td></tr>
            ) : (
              swaps.map(s => {
                const isAccepted = s.status === 'Accepted';
                const isApproved = s.status === 'Approved';
                return (
                  <tr key={s._id}>
                    <td>
                      <p className="font-semibold text-slate-800 text-sm">{s.requesterName || s.requester?.fullName}</p>
                      <p className="text-xs text-slate-400">{s.requesterEmployeeId || s.requester?.employeeId}</p>
                    </td>
                    <td>
                      <p className="font-semibold text-slate-800 text-sm">{formatDate(s.requesterShiftDate)}</p>
                      <Badge variant={getShiftBadgeClass(s.requesterShiftType as ShiftType)}>
                        {humanizeStatus(s.requesterShiftType)}
                      </Badge>
                    </td>
                    <td className="text-slate-400 text-lg">↔</td>
                    <td>
                      <p className="font-semibold text-slate-800 text-sm">{s.targetEmployeeName || s.targetEmployee?.fullName}</p>
                      <p className="text-xs text-slate-400">{s.targetEmployeeId || s.targetEmployee?.employeeId}</p>
                    </td>
                    <td>
                      <p className="font-semibold text-slate-800 text-sm">{formatDate(s.targetShiftDate)}</p>
                      <Badge variant={getShiftBadgeClass(s.targetShiftType as ShiftType)}>
                        {humanizeStatus(s.targetShiftType)}
                      </Badge>
                    </td>
                    <td>
                      <p className="text-xs text-slate-600 max-w-32 truncate" title={s.reason}>{s.reason}</p>
                    </td>
                    <td>
                      <Badge variant={s.targetResponse === 'Accepted' ? 'badge-green' : s.targetResponse === 'Rejected' ? 'badge-red' : 'badge-amber'}>
                        {s.targetResponse || 'Pending'}
                      </Badge>
                    </td>
                    <td>
                      <Badge variant={getRequestStatusBadge(s.status.toLowerCase())}>
                        {humanizeStatus(s.status)}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex gap-1 items-center">
                        <button onClick={() => setViewSwap(s)} className="btn-ghost btn-sm px-2 text-xs flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" /> Details
                        </button>
                        {isAccepted && (
                          <>
                            <button
                              onClick={() => handleDecide(s._id, 'approve')}
                              className="btn-ghost btn-sm p-1.5 rounded text-green-600 hover:bg-green-50"
                              title="Approve Swap"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDecide(s._id, 'cancel')}
                              className="btn-ghost btn-sm p-1.5 rounded text-red-500 hover:bg-red-50"
                              title="Cancel Swap"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* View swap modal */}
      {viewSwap && (
        <Modal isOpen={!!viewSwap} onClose={() => setViewSwap(null)} title="Shift Swap Details" size="md">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-400 mb-1">Requester</p>
                <p className="font-semibold text-sm">{viewSwap.requesterName || viewSwap.requester?.fullName}</p>
                <p className="text-xs text-slate-500">{formatDate(viewSwap.requesterShiftDate)}</p>
                <Badge variant={getShiftBadgeClass(viewSwap.requesterShiftType as ShiftType)} className="mt-1">
                  {humanizeStatus(viewSwap.requesterShiftType)}
                </Badge>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-400 mb-1">Target Employee</p>
                <p className="font-semibold text-sm">{viewSwap.targetEmployeeName || viewSwap.targetEmployee?.fullName}</p>
                <p className="text-xs text-slate-500">{formatDate(viewSwap.targetShiftDate)}</p>
                <Badge variant={getShiftBadgeClass(viewSwap.targetShiftType as ShiftType)} className="mt-1">
                  {humanizeStatus(viewSwap.targetShiftType)}
                </Badge>
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-400 mb-1">Reason</p>
              <p className="text-sm text-slate-700 bg-slate-50 p-2.5 rounded">{viewSwap.reason}</p>
            </div>

            <div>
              <p className="text-xs text-slate-400 mb-1">Colleague Status</p>
              <Badge variant={viewSwap.targetResponse === 'Accepted' ? 'badge-green' : viewSwap.targetResponse === 'Rejected' ? 'badge-red' : 'badge-amber'}>
                {viewSwap.targetResponse ? `Colleague ${viewSwap.targetResponse}` : 'Awaiting Colleague Response'}
              </Badge>
            </div>

            {viewSwap.eligibilityChecks && viewSwap.eligibilityChecks.length > 0 && (
              <div>
                <p className="text-xs text-slate-400 mb-2">Automated Eligibility Checks</p>
                <div className="space-y-1.5">
                  {viewSwap.eligibilityChecks.map((check: any) => (
                    <div key={check.label} className="flex items-center gap-2 text-xs">
                      <div className={`h-4 w-4 rounded-full flex items-center justify-center ${check.passed ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {check.passed ? '✓' : '✕'}
                      </div>
                      <span className={check.passed ? 'text-slate-700' : 'text-red-600 font-medium'}>
                        {check.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewSwap.status === 'Accepted' && (
              <div className="border-t pt-4 space-y-3">
                <input
                  type="text"
                  placeholder="Optional note / feedback..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  value={adminNote}
                  onChange={e => setAdminNote(e.target.value)}
                />
                <div className="flex gap-3 justify-end">
                  <Button variant="danger" size="sm" onClick={() => handleDecide(viewSwap._id, 'cancel')} disabled={submitting}>
                    Reject Swap
                  </Button>
                  <Button variant="success" size="sm" onClick={() => handleDecide(viewSwap._id, 'approve')} disabled={submitting}>
                    Approve & Update Schedules
                  </Button>
                </div>
              </div>
            )}

            {viewSwap.status === 'Approved' && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-xs text-green-800">
                ✓ This shift swap was approved by HR and both employees' schedules have been updated in the database.
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
