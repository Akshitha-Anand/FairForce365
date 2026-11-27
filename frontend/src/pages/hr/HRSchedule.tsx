import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Cpu, Download, Plus, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { Button, Modal, Badge, Tabs, Input, Select } from '../../components/ui';
import { getShiftColor, formatDate, getDayOfWeek } from '../../utils/helpers';
import type { ShiftType } from '../../types';
import toast from 'react-hot-toast';

const SHIFT_ABBR: Record<string, string> = { morning: 'M', afternoon: 'A', night: 'N', off: '—' };

export default function HRSchedule() {
  const [view, setView] = useState<'week' | 'month'>('week');
  const [employees, setEmployees] = useState<any[]>([]);
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // AI Modal
  const [aiOpen, setAiOpen] = useState(false);
  const [aiRunning, setAiRunning] = useState(false);
  const [aiResult, setAiResult] = useState<any | null>(null);
  const [aiStartDate, setAiStartDate] = useState(new Date().toISOString().split('T')[0]);
  const defaultEnd = new Date();
  defaultEnd.setDate(defaultEnd.getDate() + 6);
  const [aiEndDate, setAiEndDate] = useState(defaultEnd.toISOString().split('T')[0]);
  const [priorities, setPriorities] = useState({
    fairness: 50,
    preferences: 40,
    coverage: 60,
    workloadBalance: 50,
  });

  // Manual Shift Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [shiftDate, setShiftDate] = useState(new Date().toISOString().split('T')[0]);
  const [shiftType, setShiftType] = useState('morning');
  const [location, setLocation] = useState('');
  const [creating, setCreating] = useState(false);

  // Week offset navigation
  const [weekOffset, setWeekOffset] = useState(0);

  const today = new Date();
  const baseDate = new Date(today);
  baseDate.setDate(today.getDate() + weekOffset * 7);
  const dayOfWeek = baseDate.getDay();
  const monday = new Date(baseDate);
  monday.setDate(baseDate.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [emps, shs] = await Promise.all([
        api.getEmployees(),
        api.getAllShifts({ start: weekDates[0], end: weekDates[6] }),
      ]);
      setEmployees(emps);
      setShifts(shs);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load schedule');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [weekOffset]);

  const getShift = (emp: any, dateStr: string) => {
    return shifts.find(s => {
      const sDate = new Date(s.date).toISOString().split('T')[0];
      const matchEmp = s.employeeId === emp.employeeId || s.employee?._id === emp._id || s.employee === emp._id;
      return matchEmp && sDate === dateStr;
    });
  };

  const handleAIRun = async () => {
    setAiRunning(true);
    try {
      const res = await api.aiAllocate({
        startDate: aiStartDate,
        endDate: aiEndDate,
        priorities,
      });
      setAiResult(res);
      toast.success(res.message || 'AI allocation complete!');
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'AI allocation failed');
    } finally {
      setAiRunning(false);
    }
  };

  const handleCreateShift = async () => {
    if (!selectedEmpId || !shiftDate || !shiftType) {
      toast.error('Please choose employee, date, and shift type');
      return;
    }
    setCreating(true);
    try {
      await api.createShift({
        employeeMongoId: selectedEmpId,
        date: shiftDate,
        shiftType,
        location,
      });
      toast.success('Shift assigned successfully');
      setCreateOpen(false);
      setSelectedEmpId('');
      setLocation('');
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to assign shift');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Schedule</h1>
          <p className="page-subtitle">Real-time team schedules backed by MongoDB and FairForce AI engine</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" icon={<Plus className="h-4 w-4" />} size="sm" onClick={() => setCreateOpen(true)}>
            Add Shift
          </Button>
          <Button icon={<Cpu className="h-4 w-4" />} onClick={() => {
            setAiStartDate(weekDates[0]);
            setAiEndDate(weekDates[6]);
            setAiResult(null);
            setAiOpen(true);
          }}>
            AI Auto Allocate
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="card p-4 flex flex-wrap items-center gap-4">
        <Tabs
          tabs={[{ id: 'week', label: 'Week View' }, { id: 'month', label: 'Month View' }]}
          active={view} onChange={id => setView(id as 'week' | 'month')}
        />
        <div className="flex items-center gap-2 ml-auto">
          <button onClick={() => setWeekOffset(p => p - 1)} className="btn-ghost p-1.5 rounded">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-medium text-slate-700 whitespace-nowrap">
            {formatDate(weekDates[0], 'MMM d')} – {formatDate(weekDates[6], 'MMM d, yyyy')}
          </span>
          <button onClick={() => setWeekOffset(p => p + 1)} className="btn-ghost p-1.5 rounded">
            <ChevronRight className="h-4 w-4" />
          </button>
          <button onClick={() => setWeekOffset(0)} className="btn-secondary btn-sm">Today</button>
        </div>
      </div>

      {/* Schedule grid */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" style={{ minWidth: '700px' }}>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 whitespace-nowrap sticky left-0 bg-slate-50 z-10 min-w-40">
                  Employee
                </th>
                {weekDates.map(date => {
                  const isToday = date === new Date().toISOString().split('T')[0];
                  return (
                    <th key={date} className={`px-2 py-3 text-center text-xs font-semibold whitespace-nowrap ${isToday ? 'text-primary-700 bg-primary-50' : 'text-slate-500'}`} style={{ minWidth: '90px' }}>
                      <div>{getDayOfWeek(date)}</div>
                      <div className="font-bold">{new Date(date).getDate()}</div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400">Loading schedule data...</td></tr>
              ) : employees.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-500">No employees found. Add employees in the Employee tab.</td></tr>
              ) : (
                employees.map(emp => (
                  <tr key={emp._id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="px-4 py-2.5 sticky left-0 bg-white z-10 border-r border-slate-100">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{emp.fullName}</p>
                        <p className="text-[10px] text-slate-400">{emp.employeeId} · {emp.department || 'General'}</p>
                      </div>
                    </td>
                    {weekDates.map(date => {
                      const entry = getShift(emp, date);
                      const st = entry ? entry.shiftType : 'off';
                      const colors = getShiftColor(st as ShiftType);
                      return (
                        <td key={date} className="px-2 py-2 text-center">
                          <div
                            className="inline-flex items-center justify-center rounded-md px-2 py-1 text-xs font-bold cursor-pointer hover:opacity-80 transition-opacity relative"
                            style={{
                              backgroundColor: colors.bg,
                              color: colors.text,
                              border: `1px solid ${colors.border}`,
                              minWidth: '36px',
                            }}
                            title={entry ? `${entry.shiftName} (${entry.startTime}-${entry.endTime}) ${entry.isAIGenerated ? '• AI Allocated' : ''}` : 'Off'}
                          >
                            {SHIFT_ABBR[st] || '—'}
                            {entry?.isAIGenerated && (
                              <span className="absolute -top-1 -right-1 h-2 w-2 bg-indigo-500 rounded-full" title="AI Allocated" />
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center gap-4 text-xs text-slate-500">
          {[
            { label: 'Morning (M)', bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' },
            { label: 'Afternoon (A)', bg: '#fffbeb', text: '#b45309', border: '#fde68a' },
            { label: 'Night (N)', bg: '#eef2ff', text: '#4338ca', border: '#c7d2fe' },
            { label: 'Off (—)', bg: '#f8fafc', text: '#64748b', border: '#e2e8f0' },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div className="h-4 w-6 rounded text-[10px] flex items-center justify-center font-bold" style={{ backgroundColor: l.bg, color: l.text, border: `1px solid ${l.border}` }}>
                {l.label.split(' ')[0][0]}
              </div>
              <span>{l.label}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5 ml-auto text-indigo-700">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            <span className="font-medium">Blue dot: Generated by AI Shift Engine</span>
          </div>
        </div>
      </div>

      {/* Manual Shift Modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Assign Shift" size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Employee *</label>
            <select
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              value={selectedEmpId}
              onChange={e => setSelectedEmpId(e.target.value)}
            >
              <option value="">Select Employee...</option>
              {employees.map(emp => (
                <option key={emp._id} value={emp._id}>
                  {emp.fullName} ({emp.employeeId}) - {emp.department || 'General'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
              <input
                type="date"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                value={shiftDate}
                onChange={e => setShiftDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Shift Type *</label>
              <select
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                value={shiftType}
                onChange={e => setShiftType(e.target.value)}
              >
                <option value="morning">Morning (06:00 - 14:00)</option>
                <option value="afternoon">Afternoon (14:00 - 22:00)</option>
                <option value="night">Night (22:00 - 06:00)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location / Station</label>
            <input
              type="text"
              placeholder="e.g. Floor 2, Building A"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateShift} disabled={creating}>
              {creating ? 'Saving...' : 'Assign Shift'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* AI Scheduler Modal */}
      <Modal isOpen={aiOpen} onClose={() => setAiOpen(false)} title="🤖 FairForce AI Shift Allocator" size="lg">
        <div className="space-y-5">
          <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
            <h3 className="text-sm font-semibold text-indigo-900 mb-1">Intelligent AI Shift Engine</h3>
            <p className="text-xs text-indigo-700 leading-relaxed">
              Dynamically evaluates employee preferences, past night/weekend distribution, approved leaves, and fairness scores to allocate optimal, balanced schedules across your workforce.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Scheduling Start Date</label>
              <input
                type="date"
                className="input text-sm w-full"
                value={aiStartDate}
                onChange={e => setAiStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Scheduling End Date</label>
              <input
                type="date"
                className="input text-sm w-full"
                value={aiEndDate}
                onChange={e => setAiEndDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <p className="label mb-3">AI Optimization Weights</p>
            <div className="space-y-3">
              {[
                { key: 'fairness', label: 'Fairness & Workload Equality', desc: 'Equalises total shifts, nights, and weekend distribution' },
                { key: 'preferences', label: 'Employee Shift Preferences', desc: 'Respects first and secondary shift preferences' },
                { key: 'coverage', label: 'Department Coverage', desc: 'Ensures required staffing levels across all shifts' },
              ].map(item => (
                <div key={item.key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">{item.label}</span>
                    <span className="text-primary-600 font-bold">{(priorities as any)[item.key]}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={(priorities as any)[item.key]}
                    onChange={e => setPriorities(p => ({ ...p, [item.key]: Number(e.target.value) }))}
                    className="w-full accent-primary-600"
                  />
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {aiResult && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-green-800 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                {aiResult.message}
              </div>
              <p className="text-xs text-green-700">
                Created {aiResult.shiftsCreated} optimal shifts saved directly to MongoDB. The schedule view has been updated.
              </p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setAiOpen(false)}>Close</Button>
            <Button onClick={handleAIRun} disabled={aiRunning}>
              {aiRunning ? 'Running AI Engine...' : 'Run Shift Allocation'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
