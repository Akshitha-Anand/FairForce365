import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, Check, X, Calendar, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { employees as mockEmployees } from '../../data/mockData';
import { Button, Badge, Tabs, Modal, Textarea } from '../../components/ui';
import { getRequestStatusBadge, getShiftBadgeClass, formatDate, humanizeStatus } from '../../utils/helpers';
import toast from 'react-hot-toast';
import type { ShiftType } from '../../types';

export default function EmployeeShiftRequests() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'incoming' | 'sent'>('incoming');
  const [incomingSwaps, setIncomingSwaps] = useState<any[]>([]);
  const [sentSwaps, setSentSwaps] = useState<any[]>([]);
  const [myShifts, setMyShifts] = useState<any[]>([]);
  const [colleagues, setColleagues] = useState<any[]>([]);
  const [allShifts, setAllShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [swapOpen, setSwapOpen] = useState(false);
  const [selectedMyShiftId, setSelectedMyShiftId] = useState('');
  const [selectedColleagueId, setSelectedColleagueId] = useState('');
  const [selectedColleagueShiftId, setSelectedColleagueShiftId] = useState('');
  const [swapReason, setSwapReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [incoming, sent, shifts, emps, allS] = await Promise.all([
        api.getIncomingSwaps().catch(() => []),
        api.getSentSwaps().catch(() => []),
        api.getMyShifts().catch(() => []),
        api.getEmployees().catch(() => []),
        api.getAllShifts().catch(() => []),
      ]);
      setIncomingSwaps(incoming);
      setSentSwaps(sent);
      setMyShifts(Array.isArray(shifts) ? shifts.filter((s: any) => s.shiftType !== 'off') : []);
      setAllShifts(Array.isArray(allS) ? allS : []);

      // Filter out current user from colleague list
      const userEmail = (user?.email || '').toLowerCase().trim();
      const userEmpId = user?.employeeId;
      const userId = user?.id;

      // Always prefer live API data; fall back to mock only if API returned nothing
      const rawList = Array.isArray(emps) && emps.length > 0 ? emps : mockEmployees;
      const filteredColleagues = rawList.filter((e: any) => {
        const eId = String(e._id || e.id || '');
        const currentUserId = String(userId || '');
        const eEmail = (e.email || '').toLowerCase().trim();
        const eEmpId = (e.employeeId || '').trim();
        const isMe =
          (currentUserId && eId === currentUserId) ||
          (userEmpId && userEmpId === eEmpId) ||
          (userEmail && eEmail && eEmail === userEmail);
        return !isMe && (e.employmentStatus === 'Active' || e.status !== 'Inactive');
      });

      setColleagues(filteredColleagues);

      // Auto-select first colleague if none selected yet (don't override user's choice)
      if (filteredColleagues.length > 0) {
        setSelectedColleagueId(prev => {
          const stillValid = prev && filteredColleagues.some(c => String(c._id || c.id) === String(prev));
          return stillValid ? prev : String(filteredColleagues[0]._id || filteredColleagues[0].id);
        });
      }
      // Auto-select first own shift
      const workableShifts = Array.isArray(shifts) ? shifts.filter((s: any) => s.shiftType !== 'off') : [];
      if (workableShifts.length > 0) {
        setSelectedMyShiftId(prev => prev && workableShifts.some((s: any) => s._id === prev) ? prev : workableShifts[0]._id);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Shifts belonging to chosen colleague
  const selectedColleague = colleagues.find(c => String(c._id || c.id) === String(selectedColleagueId));
  const colleagueShifts = allShifts.filter((s: any) => {
    const empMongoId = String(typeof s.employee === 'object' ? (s.employee?._id || '') : (s.employee || ''));
    const chosenColleagueId = String(selectedColleagueId || '');
    const matchId = (chosenColleagueId && empMongoId === chosenColleagueId) ||
                    (selectedColleague?.employeeId && s.employeeId === selectedColleague.employeeId);
    return matchId && s.shiftType !== 'off';
  });

  // Auto-select first available colleague shift
  useEffect(() => {
    if (colleagueShifts.length > 0) {
      if (!selectedColleagueShiftId || !colleagueShifts.some(s => s._id === selectedColleagueShiftId)) {
        setSelectedColleagueShiftId(colleagueShifts[0]._id);
      }
    } else {
      setSelectedColleagueShiftId('');
    }
  }, [selectedColleagueId, colleagueShifts]);

  const handleRespond = async (swapId: string, action: 'accept' | 'reject') => {
    try {
      await api.respondToSwap(swapId, action);
      toast.success(`Swap request ${action}ed successfully`);
      loadData();
    } catch (err: any) {
      toast.error(err.message || `Failed to ${action} swap`);
    }
  };

  const handleCreateSwap = async () => {
    if (!selectedMyShiftId) {
      toast.error('Please select your shift to swap.');
      return;
    }
    if (!selectedColleagueId) {
      toast.error('Please select a colleague.');
      return;
    }
    if (!selectedColleagueShiftId) {
      toast.error('Please select the colleague shift you wish to take.');
      return;
    }
    if (!swapReason.trim()) {
      toast.error('Please provide a reason for the swap.');
      return;
    }

    setSubmitting(true);
    try {
      await api.createSwap({
        requesterShiftId: selectedMyShiftId,
        targetShiftId: selectedColleagueShiftId,
        reason: swapReason,
      });
      toast.success('Swap request submitted! Colleague and HR have been notified.');
      setSwapOpen(false);
      setSwapReason('');
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create swap request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Shift Requests</h1>
          <p className="page-subtitle">Swap shifts with colleagues and respond to incoming requests</p>
        </div>
        <div className="flex gap-2">
          <Button icon={<ArrowLeftRight className="h-4 w-4" />} onClick={() => { setSwapOpen(true); loadData(); }}>
            Request Swap
          </Button>
        </div>
      </div>

      <Tabs
        tabs={[
          { id: 'incoming', label: `Incoming Requests (${incomingSwaps.filter(s => s.status === 'Pending').length} pending)` },
          { id: 'sent', label: `My Sent Requests (${sentSwaps.length})` },
        ]}
        active={tab}
        onChange={(t: string) => setTab(t as any)}
      />

      {tab === 'incoming' && (
        <div className="card overflow-hidden p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Requester</th>
                <th>Their Shift</th>
                <th>↔</th>
                <th>Your Shift</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading incoming requests...</td></tr>
              ) : incomingSwaps.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-slate-500">No incoming swap requests for you.</td></tr>
              ) : (
                incomingSwaps.map((s: any) => (
                  <tr key={s._id}>
                    <td>
                      <p className="font-semibold text-slate-800 text-sm">{s.requesterName || s.requester?.fullName}</p>
                      <p className="text-xs text-slate-400">{s.requesterEmployeeId || s.requester?.employeeId}</p>
                    </td>
                    <td>
                      <p className="font-semibold text-slate-800 text-sm">{formatDate(s.requesterShiftDate)}</p>
                      <Badge variant={getShiftBadgeClass(s.requesterShiftType as ShiftType)} className="mt-1">
                        {humanizeStatus(s.requesterShiftType)}
                      </Badge>
                    </td>
                    <td className="text-slate-400">↔</td>
                    <td>
                      <p className="font-semibold text-slate-800 text-sm">{formatDate(s.targetShiftDate)}</p>
                      <Badge variant={getShiftBadgeClass(s.targetShiftType as ShiftType)} className="mt-1">
                        {humanizeStatus(s.targetShiftType)}
                      </Badge>
                    </td>
                    <td>
                      <p className="text-xs text-slate-600 max-w-xs truncate" title={s.reason}>{s.reason}</p>
                    </td>
                    <td>
                      <Badge variant={getRequestStatusBadge(s.status.toLowerCase())}>
                        {humanizeStatus(s.status)}
                      </Badge>
                    </td>
                    <td>
                      {s.status === 'Pending' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleRespond(s._id, 'accept')}
                            className="btn-ghost btn-sm p-1.5 rounded text-green-600 hover:bg-green-50 flex items-center gap-1 font-medium text-xs"
                            title="Accept Request"
                          >
                            <Check className="h-4 w-4" /> Accept
                          </button>
                          <button
                            onClick={() => handleRespond(s._id, 'reject')}
                            className="btn-ghost btn-sm p-1.5 rounded text-red-500 hover:bg-red-50 flex items-center gap-1 font-medium text-xs"
                            title="Reject Request"
                          >
                            <X className="h-4 w-4" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">
                          {s.status === 'Accepted' ? 'Awaiting HR Approval' : s.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'sent' && (
        <div className="card overflow-hidden p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Your Shift</th>
                <th>↔</th>
                <th>Colleague</th>
                <th>Their Shift</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-400">Loading sent requests...</td></tr>
              ) : sentSwaps.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-500">No sent requests found.</td></tr>
              ) : (
                sentSwaps.map((s: any) => (
                  <tr key={s._id}>
                    <td>
                      <p className="font-semibold text-slate-800 text-sm">{formatDate(s.requesterShiftDate)}</p>
                      <Badge variant={getShiftBadgeClass(s.requesterShiftType as ShiftType)} className="mt-1">
                        {humanizeStatus(s.requesterShiftType)}
                      </Badge>
                    </td>
                    <td className="text-slate-400">↔</td>
                    <td>
                      <p className="font-semibold text-slate-800 text-sm">{s.targetEmployeeName || s.targetEmployee?.fullName}</p>
                      <p className="text-xs text-slate-400">{s.targetEmployeeId || s.targetEmployee?.employeeId}</p>
                    </td>
                    <td>
                      <p className="font-semibold text-slate-800 text-sm">{formatDate(s.targetShiftDate)}</p>
                      <Badge variant={getShiftBadgeClass(s.targetShiftType as ShiftType)} className="mt-1">
                        {humanizeStatus(s.targetShiftType)}
                      </Badge>
                    </td>
                    <td>
                      <p className="text-xs text-slate-600 max-w-xs truncate" title={s.reason}>{s.reason}</p>
                    </td>
                    <td>
                      <Badge variant={getRequestStatusBadge(s.status.toLowerCase())}>
                        {humanizeStatus(s.status)}
                      </Badge>
                      {s.status === 'Accepted' && (
                        <p className="text-[11px] text-amber-600 mt-0.5">Colleague accepted · HR review pending</p>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal to Request Swap */}
      <Modal isOpen={swapOpen} onClose={() => setSwapOpen(false)} title="Request Shift Swap" size="md">
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
            Select the shift you want to give up and the colleague shift you want to take. The colleague and HR will be notified to review.
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Your Shift to Swap *</label>
            <select
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              value={selectedMyShiftId}
              onChange={e => setSelectedMyShiftId(e.target.value)}
            >
              <option value="">Select your shift...</option>
              {myShifts.map((s: any) => (
                <option key={s._id} value={s._id}>
                  {formatDate(s.date)} — {s.shiftName || s.shiftType} ({s.startTime} - {s.endTime})
                </option>
              ))}
            </select>
            {myShifts.length === 0 && (
              <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" /> You have no assigned shifts currently scheduled. Please request HR to assign a shift or run AI allocation.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Colleague to Swap With *</label>
            <select
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              value={selectedColleagueId}
              onChange={e => {
                setSelectedColleagueId(e.target.value);
                setSelectedColleagueShiftId('');
              }}
            >
              <option value="">Select colleague...</option>
              {colleagues.map((c: any) => {
                const cId = c._id || c.id;
                const cName = c.fullName || c.name;
                const cEmpId = c.employeeId;
                const cDept = c.department || c.departmentName;
                return (
                  <option key={cId} value={cId}>
                    {cName} ({cEmpId}) — {cDept}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedColleagueId && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Colleague's Shift *</label>
              <select
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                value={selectedColleagueShiftId}
                onChange={e => setSelectedColleagueShiftId(e.target.value)}
              >
                <option value="">Select target shift...</option>
                {colleagueShifts.map((s: any) => (
                  <option key={s._id} value={s._id}>
                    {formatDate(s.date)} — {s.shiftName || s.shiftType} ({s.startTime} - {s.endTime})
                  </option>
                ))}
              </select>
              {colleagueShifts.length === 0 && (
                <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" /> No scheduled shifts found for this colleague. Select another colleague with scheduled shifts.
                </p>
              )}
            </div>
          )}

          <Textarea
            label="Reason for Swap *"
            rows={2}
            value={swapReason}
            onChange={e => setSwapReason(e.target.value)}
            placeholder="e.g. Doctor appointment, family commitment, study schedule..."
          />

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setSwapOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateSwap} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Swap Request'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
