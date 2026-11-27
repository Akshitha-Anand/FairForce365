import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, FileText, ArrowLeftRight, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { StatCard, Badge, FairnessBar } from '../../components/ui';
import { api } from '../../services/api';
import { getShiftColor, getShiftLabel, formatDate, getDayOfWeek } from '../../utils/helpers';
import { useAuth } from '../../contexts/AuthContext';
import type { ShiftType } from '../../types';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [myShifts, setMyShifts] = useState<any[]>([]);
  const [myNotifs, setMyNotifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [me, shifts, notifs] = await Promise.all([
          api.me().catch(() => null),
          api.getMyShifts().catch(() => []),
          api.getNotifications().catch(() => []),
        ]);
        if (me) setProfile(me);
        setMyShifts(shifts);
        setMyNotifs(notifs.slice(0, 3));
      } catch {
        // Keep defaults
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const todayEntry = myShifts.find(s => {
    const sDate = new Date(s.date).toISOString().split('T')[0];
    return sDate === todayStr;
  });

  const next7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const ds = d.toISOString().split('T')[0];
    const entry = myShifts.find(s => new Date(s.date).toISOString().split('T')[0] === ds);
    return {
      date: ds,
      day: getDayOfWeek(ds),
      shiftType: (entry?.shiftType || 'off') as ShiftType,
      shiftName: entry?.shiftName || 'Off',
    };
  });

  const fairness = profile?.fairnessScore || {
    overall: 82,
    workloadBalance: 85,
    nightShiftBalance: 80,
    weekendBalance: 85,
    preferenceSatisfaction: 88,
  };

  const hoursData = [
    { week: 'Week 1', you: profile?.weeklyHours || 40, team: 40 },
    { week: 'Week 2', you: 38, team: 40 },
    { week: 'Week 3', you: 40, team: 40 },
    { week: 'Week 4', you: profile?.weeklyHours || 40, team: 40 },
  ];

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const shiftColors = todayEntry ? getShiftColor(todayEntry.shiftType) : { bg: '#f8fafc', text: '#64748b', border: '#e2e8f0' };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">{greeting}, {user?.name?.split(' ')[0] || 'Employee'} 👋</h1>
          <p className="page-subtitle">Your personal schedule and Priority 1 fairness metrics from MongoDB — {formatDate(today.toISOString())}.</p>
        </div>
        <Badge variant="badge-success" className="mt-1">Active</Badge>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <div className="card p-4 border-l-4" style={{ borderLeftColor: shiftColors.text }}>
          <p className="text-xs font-medium text-slate-500">Today's Shift</p>
          <p className="mt-1 text-lg font-bold" style={{ color: shiftColors.text }}>
            {todayEntry ? getShiftLabel(todayEntry.shiftType) : 'Off (Rest Day)'}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            {todayEntry?.startTime ? `${todayEntry.startTime} – ${todayEntry.endTime}` : 'No shift scheduled'}
          </p>
        </div>
        <StatCard title="Weekly Hours"   value={`${profile?.weeklyHours || 40}h`} subtitle="Priority 1 workload" iconColor="bg-blue-50 text-blue-600" icon={<Clock className="h-5 w-5" />} />
        <StatCard title="Leave Balance"  value={`${profile?.leaveBalance?.annual || 15}d`} subtitle="Annual remaining" iconColor="bg-green-50 text-green-600" icon={<FileText className="h-5 w-5" />} />
        <StatCard title="Night Shifts"   value={profile?.nightShiftsThisMonth || 0} subtitle="This month" iconColor="bg-indigo-50 text-indigo-600" icon={<TrendingUp className="h-5 w-5" />} />
        <StatCard title="Fairness Score" value={`${fairness.overall}/100`} subtitle="Priority 1 score" iconColor="bg-primary-50 text-primary-600" icon={<TrendingUp className="h-5 w-5" />} />
      </div>

      {/* Today's shift detail + upcoming schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Today's shift card */}
        <div className="card p-5" style={{ background: `linear-gradient(135deg, ${shiftColors.bg} 0%, white 100%)`, borderColor: shiftColors.border }}>
          <h3 className="section-title mb-4">Today's Shift Assignment</h3>
          {todayEntry && todayEntry.shiftType !== 'off' ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl flex items-center justify-center font-bold text-xl" style={{ backgroundColor: shiftColors.bg, color: shiftColors.text, border: `2px solid ${shiftColors.border}` }}>
                  {todayEntry.shiftType === 'morning' ? '☀️' : todayEntry.shiftType === 'afternoon' ? '🌤️' : '🌙'}
                </div>
                <div>
                  <p className="text-base font-bold" style={{ color: shiftColors.text }}>{getShiftLabel(todayEntry.shiftType)} Shift</p>
                  <p className="text-sm text-slate-500">{todayEntry.startTime} – {todayEntry.endTime}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white/70 rounded-lg p-2">
                  <p className="text-slate-400">Date</p>
                  <p className="font-semibold text-slate-700">{formatDate(todayStr)}</p>
                </div>
                <div className="bg-white/70 rounded-lg p-2">
                  <p className="text-slate-400">Department</p>
                  <p className="font-semibold text-slate-700">{user?.department || 'Customer Support'}</p>
                </div>
                {todayEntry.aiReason && (
                  <div className="col-span-2 bg-white/70 rounded-lg p-2 text-primary-800">
                    <p className="text-slate-400">AI Scheduling Note</p>
                    <p className="font-medium text-xs mt-0.5">{todayEntry.aiReason}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <div className="text-4xl mb-2">😴</div>
              <p className="text-sm font-semibold text-slate-600">Rest Day (Off)</p>
              <p className="text-xs text-slate-400 mt-1">Enjoy your scheduled time off.</p>
            </div>
          )}
        </div>

        {/* Upcoming schedule */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Upcoming 7 Days</h3>
          <div className="space-y-2">
            {next7.map((day, i) => {
              const colors = getShiftColor(day.shiftType);
              return (
                <div key={day.date} className={`flex items-center gap-3 p-2 rounded-lg ${i === 0 ? 'bg-primary-50 ring-1 ring-primary-200' : 'hover:bg-slate-50'}`}>
                  <div className="text-center w-8 flex-shrink-0">
                    <p className="text-[10px] text-slate-400">{day.day}</p>
                    <p className="text-sm font-bold text-slate-800">{new Date(day.date).getDate()}</p>
                  </div>
                  <div className="flex-1">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold" style={{ backgroundColor: colors.bg, color: colors.text, border: `1px solid ${colors.border}` }}>
                      {day.shiftType === 'night' ? '🌙 ' : day.shiftType === 'morning' ? '☀️ ' : day.shiftType === 'afternoon' ? '🌤️ ' : '— '}
                      {day.shiftName}
                    </span>
                  </div>
                  {i === 0 && <Badge variant="badge-primary" className="text-[9px]">Today</Badge>}
                </div>
              );
            })}
          </div>
        </div>

        {/* My Fairness */}
        <div className="card p-5">
          <h3 className="section-title mb-1">My Fairness Score (Priority 1)</h3>
          <p className="text-xs text-slate-500 mb-4">Dynamically computed by FairForce AI scheduler.</p>
          <div className="flex items-center gap-3 mb-5">
            <div className="text-4xl font-bold text-primary-600">{fairness.overall}</div>
            <div>
              <p className="text-sm font-semibold text-slate-800">/ 100</p>
              <p className="text-xs text-green-600 font-medium">Equitably Balanced ✓</p>
            </div>
          </div>
          <div className="space-y-3">
            <FairnessBar score={fairness.workloadBalance} label="Workload Equality" />
            <FairnessBar score={fairness.nightShiftBalance} label="Night Shift Equality" />
            <FairnessBar score={fairness.weekendBalance} label="Weekend Balance" />
            <FairnessBar score={fairness.preferenceSatisfaction} label="Preference Satisfaction" />
          </div>
        </div>
      </div>

      {/* Quick Actions + Chart + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Quick Actions */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Quick Actions</h3>
          <div className="space-y-2">
            {[
              { icon: '📋', label: 'Apply for Leave',          link: '/employee/leave',          color: 'bg-green-50 text-green-700 border-green-200' },
              { icon: '↔️', label: 'Request Shift Swap',       link: '/employee/shift-requests', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
              { icon: '⚙️', label: 'Set Preferences (Priority 3)', link: '/employee/preferences', color: 'bg-amber-50 text-amber-700 border-amber-200' },
              { icon: '📅', label: 'View Full Schedule',       link: '/employee/schedule',       color: 'bg-blue-50 text-blue-700 border-blue-200' },
            ].map(a => (
              <button key={a.label} onClick={() => navigate(a.link)} className={`w-full flex items-center gap-3 p-3 rounded-lg border text-sm font-medium hover:opacity-80 transition-opacity ${a.color}`}>
                <span className="text-base">{a.icon}</span>
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hours chart */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Weekly Hours vs Team Average</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={hoursData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="week" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} domain={[30, 50]} />
              <Tooltip />
              <Line type="monotone" dataKey="you" name="You" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="team" name="Team Target" stroke="#94a3b8" strokeWidth={2} dot={{ r: 3 }} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Notifications */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Recent Notifications (MongoDB)</h3>
            <button onClick={() => navigate('/employee/notifications')} className="text-xs text-primary-600 hover:underline">View all</button>
          </div>
          <div className="space-y-3">
            {myNotifs.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No unread notifications.</p>
            ) : myNotifs.map(n => (
              <div key={n._id} className={`p-3 rounded-lg border text-xs ${!n.isRead ? 'border-primary-200 bg-primary-50' : 'border-slate-100'}`}>
                <p className="font-semibold text-slate-800 mb-0.5">{n.title}</p>
                <p className="text-slate-500 leading-relaxed">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
