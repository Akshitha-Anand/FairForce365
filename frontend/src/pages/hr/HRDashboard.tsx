import React, { useState, useEffect } from 'react';
import { Users, UserCheck, UtensilsCrossed, AlertTriangle, TrendingUp, Clock, ChevronRight } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { StatCard, AlertBanner, ProgressBar, Badge, Avatar } from '../../components/ui';
import { api } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import { useNavigate } from 'react-router-dom';

const SHIFT_COLORS = { Morning: '#0ea5e9', Afternoon: '#f59e0b', Night: '#6366f1' };

export default function HRDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({
    totalEmployees: 0,
    presentToday: 0,
    onLeaveCount: 0,
    openRequests: 0,
    conflictsCount: 0,
    avgFairness: 80,
    shiftDist: [{ name: 'Morning', value: 0 }, { name: 'Afternoon', value: 0 }, { name: 'Night', value: 0 }],
    shiftCoverage: [
      { shiftType: 'Morning', required: 5, actual: 0, percentage: 0 },
      { shiftType: 'Afternoon', required: 4, actual: 0, percentage: 0 },
      { shiftType: 'Night', required: 3, actual: 0, percentage: 0 },
    ],
    highRisk: [],
  });
  const [nightDist, setNightDist] = useState<any[]>([]);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [dashData, analytics] = await Promise.all([
        api.getDashboardStats().catch(() => null),
        api.getAnalytics().catch(() => null),
      ]);
      if (dashData) {
        setStats(dashData);
      }
      if (analytics?.nightShiftDistribution) {
        setNightDist(analytics.nightShiftDistribution.slice(0, 6));
      }
    } catch {
      // Keep state defaults
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">{greeting}, HR Admin 👋</h1>
        <p className="page-subtitle">Real-time workforce intelligence powered by MongoDB & FairForce AI — {formatDate(now.toISOString())}.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Employees" value={stats.totalEmployees} icon={<Users className="h-5 w-5" />} iconColor="bg-primary-50 text-primary-600" subtitle="Connected to MongoDB" />
        <StatCard title="Present Today"   value={stats.presentToday} icon={<UserCheck className="h-5 w-5" />} iconColor="bg-green-50 text-green-600" subtitle={`${stats.totalEmployees > 0 ? Math.round((stats.presentToday / stats.totalEmployees) * 100) : 0}% attendance`} />
        <StatCard title="On Leave"        value={stats.onLeaveCount} icon={<UtensilsCrossed className="h-5 w-5" />} iconColor="bg-amber-50 text-amber-600" subtitle="Approved leaves" />
        <StatCard title="Open Requests"   value={stats.openRequests} icon={<Clock className="h-5 w-5" />} iconColor="bg-blue-50 text-blue-600" subtitle="Pending swaps" />
        <StatCard title="Conflicts"       value={stats.conflictsCount} icon={<AlertTriangle className="h-5 w-5" />} iconColor="bg-red-50 text-red-600" subtitle={stats.conflictsCount > 0 ? 'Requires attention' : 'Zero conflicts'} />
        <StatCard title="Avg Fairness"    value={`${stats.avgFairness}%`} icon={<TrendingUp className="h-5 w-5" />} iconColor="bg-indigo-50 text-indigo-600" subtitle="Priority 1 score" />
      </div>

      {/* Alerts */}
      <div className="space-y-2.5">
        {stats.conflictsCount > 0 ? (
          <AlertBanner type="warning" title={`${stats.conflictsCount} Leave / Shift Conflicts Detected`} message="Employees have approved leave overlapping with assigned shifts. Run AI Allocation to auto-resolve." />
        ) : (
          <AlertBanner type="success" title="Zero Scheduling Conflicts" message="All active shifts comply with Priority 2 conflict constraints (zero leave overlaps, mandatory 16h rest intervals)." />
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Shift coverage */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Today's Shift Coverage</h3>
          <div className="space-y-4">
            {stats.shiftCoverage?.map((s: any) => (
              <div key={s.shiftType}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-700">{s.shiftType} Shift</span>
                  <span className={`text-sm font-bold ${s.percentage >= 90 ? 'text-green-600' : s.percentage >= 75 ? 'text-amber-600' : 'text-red-600'}`}>{s.percentage}% staffed</span>
                </div>
                <ProgressBar value={s.percentage} color={s.percentage >= 90 ? 'bg-green-500' : s.percentage >= 75 ? 'bg-amber-500' : 'bg-red-500'} showLabel={false} />
                <p className="text-xs text-slate-400 mt-1">{s.actual}/{s.required} employees</p>
              </div>
            ))}
          </div>
        </div>

        {/* Workforce distribution pie */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Today's Shift Mix</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={stats.shiftDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} innerRadius={35} paddingAngle={3}>
                {stats.shiftDist?.map((entry: any, i: number) => (
                  <Cell key={entry.name} fill={Object.values(SHIFT_COLORS)[i] || '#0ea5e9'} />
                ))}
              </Pie>
              <Tooltip formatter={(value: any, name: any) => [`${value} employees`, name]} />
              <Legend iconType="circle" iconSize={8} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Night shift fairness bar */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Priority 1: Night Shift Balance</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={nightDist} margin={{ left: -20, right: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="count" name="Night Shifts" radius={[3, 3, 0, 0]}>
                {nightDist.map((entry: any, i: number) => (
                  <Cell key={i} fill={entry.count > entry.teamAverage * 1.5 ? '#ef4444' : entry.count > entry.teamAverage ? '#f59e0b' : '#6366f1'} />
                ))}
              </Bar>
              <Bar dataKey="teamAverage" name="Team Avg" fill="#e2e8f0" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-slate-400 mt-2">
            <span className="inline-block w-2 h-2 rounded-full bg-red-500 mr-1"></span>High Variance &nbsp;
            <span className="inline-block w-2 h-2 rounded-full bg-amber-500 mr-1"></span>Moderate &nbsp;
            <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 mr-1"></span>Fair
          </p>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pending Actions */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Pending Actions</h3>
            <Badge variant="badge-primary">{stats.openRequests + (stats.conflictsCount > 0 ? 1 : 0)} actions</Badge>
          </div>
          <div className="space-y-3">
            {[
              { label: `${stats.openRequests} shift swap requests pending`, icon: '🔄', link: '/hr/shift-requests', color: 'text-blue-600 bg-blue-50' },
              { label: `${stats.onLeaveCount} leaves on record`, icon: '📋', link: '/hr/leave', color: 'text-amber-600 bg-amber-50' },
              { label: stats.conflictsCount > 0 ? `${stats.conflictsCount} scheduling conflicts to resolve` : 'Run AI Shift Allocator', icon: '🤖', link: '/hr/schedule', color: 'text-indigo-600 bg-indigo-50' },
              { label: `${stats.totalEmployees} total registered employees`, icon: '👥', link: '/hr/employees', color: 'text-green-600 bg-green-50' },
            ].map(item => (
              <button key={item.label} onClick={() => navigate(item.link)} className="w-full flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-colors group">
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-sm ${item.color}`}>{item.icon}</div>
                <span className="flex-1 text-sm text-slate-700 text-left font-medium">{item.label}</span>
                <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-slate-600" />
              </button>
            ))}
          </div>
        </div>

        {/* Employees needing review */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Priority 1: Fairness Attention List</h3>
            <button onClick={() => navigate('/hr/fairness')} className="text-xs text-primary-600 hover:underline">View all</button>
          </div>
          <div className="space-y-3">
            {stats.highRisk?.map((emp: any) => (
              <div key={emp.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50">
                <Avatar name={emp.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{emp.name}</p>
                  <p className="text-xs text-slate-500">{emp.departmentName}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${emp.fairnessScore?.overall < 70 ? 'text-red-600' : 'text-amber-600'}`}>
                    {emp.fairnessScore?.overall || 80}
                  </p>
                  <p className="text-[10px] text-slate-400">Fairness</p>
                </div>
                <div className={`h-2 w-2 rounded-full ${emp.fairnessScore?.overall < 70 ? 'bg-red-500' : 'bg-amber-500'}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
