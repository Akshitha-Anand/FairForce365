import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, Building, Calendar, Clock, AlertTriangle } from 'lucide-react';
import { employees } from '../../data/mockData';
import { Avatar, Badge, FairnessBar, Button, StatCard, ProgressBar } from '../../components/ui';
import { getEmployeeStatusBadge, humanizeStatus, formatDate, getShiftBadgeClass } from '../../utils/helpers';
import type { EmployeeStatus, ShiftType } from '../../types';

export default function EmployeeProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const emp = employees.find(e => e.id === id);

  if (!emp) return (
    <div className="text-center py-20">
      <p className="text-slate-500">Employee not found.</p>
      <Button variant="ghost" onClick={() => navigate('/hr/employees')} className="mt-3">← Back</Button>
    </div>
  );

  const shiftType: ShiftType = emp.currentShiftId === 'shift-m' ? 'morning' : emp.currentShiftId === 'shift-a' ? 'afternoon' : emp.currentShiftId === 'shift-n' ? 'night' : 'off';

  return (
    <div className="space-y-5">
      {/* Back + header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/hr/employees')} className="btn-ghost p-2 rounded-lg" aria-label="Back to employees">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="page-title">Employee Profile</h1>
          <p className="page-subtitle">Full details for {emp.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left column — info */}
        <div className="space-y-4">
          {/* Basic info */}
          <div className="card p-5">
            <div className="flex items-start gap-4">
              <Avatar name={emp.name} size="lg" />
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-slate-900">{emp.name}</h2>
                <p className="text-sm text-slate-500">{emp.role}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant={getEmployeeStatusBadge(emp.status as EmployeeStatus)}>{humanizeStatus(emp.status)}</Badge>
                  <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{emp.employeeId}</code>
                </div>
              </div>
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center gap-2 text-slate-600"><Mail className="h-4 w-4 flex-shrink-0 text-slate-400" />{emp.email}</div>
              <div className="flex items-center gap-2 text-slate-600"><Phone className="h-4 w-4 flex-shrink-0 text-slate-400" />{emp.phone}</div>
              <div className="flex items-center gap-2 text-slate-600"><Building className="h-4 w-4 flex-shrink-0 text-slate-400" />{emp.departmentName}</div>
              <div className="flex items-center gap-2 text-slate-600"><Calendar className="h-4 w-4 flex-shrink-0 text-slate-400" />Joined {formatDate(emp.joinDate)}</div>
              <div className="flex items-center gap-2 text-slate-600">
                <Clock className="h-4 w-4 flex-shrink-0 text-slate-400" />
                {emp.currentShiftName ? <Badge variant={getShiftBadgeClass(shiftType)}>{emp.currentShiftName} Shift</Badge> : <span className="text-slate-400">No active shift</span>}
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="card p-5">
            <h3 className="section-title mb-3">Skills & Certifications</h3>
            <div className="flex flex-wrap gap-2">
              {emp.skills.map(s => <Badge key={s} variant="badge-primary">{s}</Badge>)}
            </div>
          </div>

          {/* Leave balance */}
          <div className="card p-5">
            <h3 className="section-title mb-3">Leave Balance</h3>
            <div className="space-y-3">
              {[
                { label: 'Annual Leave',   val: emp.leaveBalance.annual,   max: 12, color: 'bg-blue-500' },
                { label: 'Sick Leave',     val: emp.leaveBalance.sick,     max: 6,  color: 'bg-amber-500' },
                { label: 'Personal Leave', val: emp.leaveBalance.personal, max: 3,  color: 'bg-green-500' },
              ].map(l => (
                <div key={l.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600">{l.label}</span>
                    <span className="font-semibold text-slate-800">{l.val}/{l.max} days</span>
                  </div>
                  <ProgressBar value={l.val} max={l.max} color={l.color} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column — stats & fairness */}
        <div className="lg:col-span-2 space-y-4">
          {/* Workload KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard title="Weekly Hours"       value={`${emp.weeklyHours}h`}           iconColor={emp.weeklyHours > 45 ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'} />
            <StatCard title="Night Shifts/Mo"    value={emp.nightShiftsThisMonth}         iconColor={emp.nightShiftsThisMonth > 7 ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600'} />
            <StatCard title="Weekend Shifts/Mo"  value={emp.weekendShiftsThisMonth}       iconColor="bg-amber-50 text-amber-600" />
            <StatCard title="Overtime Hours"     value={`${emp.overtimeHours}h`}          iconColor={emp.overtimeHours > 5 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'} />
          </div>

          {/* Fairness breakdown */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title">Fairness Score Breakdown</h3>
              <div className="flex items-center gap-2">
                <span className={`text-2xl font-bold ${emp.fairnessScore.overall < 60 ? 'text-red-600' : emp.fairnessScore.overall < 80 ? 'text-amber-600' : 'text-green-600'}`}>{emp.fairnessScore.overall}</span>
                <span className="text-sm text-slate-400">/ 100</span>
              </div>
            </div>
            {emp.fairnessScore.overall < 60 && (
              <div className="mb-4 flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>This employee's fairness score is significantly below team average. Review shift allocation.</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <FairnessBar score={emp.fairnessScore.workloadBalance}       label="Workload Balance" />
              <FairnessBar score={emp.fairnessScore.nightShiftBalance}     label="Night Shift Balance" />
              <FairnessBar score={emp.fairnessScore.weekendBalance}        label="Weekend Balance" />
              <FairnessBar score={emp.fairnessScore.preferenceSatisfaction} label="Preference Satisfaction" />
            </div>
          </div>

          {/* Preferences */}
          {emp.preferences && (
            <div className="card p-5">
              <h3 className="section-title mb-3">Shift Preferences</h3>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { label: '1st Choice', value: emp.preferences.firstPreference },
                  { label: '2nd Choice', value: emp.preferences.secondPreference },
                  { label: '3rd Choice', value: emp.preferences.thirdPreference },
                ].map(p => (
                  <div key={p.label} className="text-center p-3 bg-slate-50 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">{p.label}</p>
                    <p className="text-sm font-semibold capitalize text-slate-800">{p.value}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                {Object.entries(emp.preferences.constraints).map(([key, val]) => (
                  <div key={key} className="flex items-center gap-2 text-xs">
                    <div className={`h-3.5 w-3.5 rounded flex items-center justify-center ${val ? 'bg-primary-600' : 'bg-slate-200'}`}>
                      {val && <svg className="h-2 w-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                    </div>
                    <span className="text-slate-600 capitalize">{key.replace(/([A-Z])/g, ' $1').toLowerCase()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
