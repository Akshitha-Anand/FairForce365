import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { api } from '../../services/api';
import { Avatar, FairnessBar, Badge, StatCard } from '../../components/ui';
import { getFairnessColor } from '../../utils/helpers';

export default function HRFairness() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFairness = async () => {
    try {
      setLoading(true);
      const data = await api.getEmployees();
      setEmployees(data);
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFairness();
  }, []);

  const sorted = [...employees].sort((a, b) => (a.fairnessScore?.overall || 80) - (b.fairnessScore?.overall || 80));
  const avgScore = employees.length > 0
    ? Math.round(employees.reduce((s, e) => s + (e.fairnessScore?.overall || 80), 0) / employees.length)
    : 80;
  const avgNight = employees.length > 0
    ? (employees.reduce((s, e) => s + (e.nightShiftsThisMonth || 0), 0) / employees.length).toFixed(1)
    : '0';
  const avgWeekend = employees.length > 0
    ? (employees.reduce((s, e) => s + (e.weekendShiftsThisMonth || 0), 0) / employees.length).toFixed(1)
    : '0';
  const avgHours = employees.length > 0
    ? (employees.reduce((s, e) => s + (e.weeklyHours || 40), 0) / employees.length).toFixed(1)
    : '40';

  const nightData = [...employees]
    .sort((a, b) => (b.nightShiftsThisMonth || 0) - (a.nightShiftsThisMonth || 0))
    .slice(0, 10)
    .map(e => ({
      name: e.fullName?.split(' ')[0] || e.name,
      count: e.nightShiftsThisMonth || 0,
      avg: parseFloat(avgNight),
    }));

  const fairnessData = employees.map(e => ({
    name: e.fullName?.split(' ')[0] || e.name,
    score: e.fairnessScore?.overall || 80,
  }));

  const imbalanced = employees.filter(e => (e.nightShiftsThisMonth || 0) > parseFloat(avgNight) * 1.5 && (e.nightShiftsThisMonth || 0) > 3);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Priority 1: Workload & Fairness</h1>
        <p className="page-subtitle">Real-time fairness distribution and workload equality from MongoDB</p>
      </div>

      {/* Team metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Team Fairness Score" value={`${avgScore}/100`} subtitle="Priority 1 Weighted Score" iconColor={avgScore >= 80 ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'} />
        <StatCard title="Avg Night Shifts" value={avgNight} subtitle="Per employee this month" iconColor="bg-indigo-50 text-indigo-600" />
        <StatCard title="Avg Weekend Shifts" value={avgWeekend} subtitle="Per employee this month" iconColor="bg-blue-50 text-blue-600" />
        <StatCard title="Avg Weekly Hours" value={`${avgHours}h`} subtitle="Workload balance target: 40h" iconColor="bg-slate-50 text-slate-600" />
      </div>

      {/* Imbalance alerts */}
      {imbalanced.length > 0 ? (
        <div className="card p-4 border-amber-200 bg-amber-50">
          <div className="flex items-start gap-2 mb-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-800">{imbalanced.length} employees have significantly above-average night shifts</p>
              <p className="text-xs text-amber-700">Team average: {avgNight} night shifts/month. AI engine auto-balances these on next schedule run.</p>
            </div>
          </div>
          <div className="space-y-2">
            {imbalanced.map(e => (
              <div key={e._id} className="flex items-center gap-3 p-2.5 bg-white rounded-lg border border-amber-200">
                <Avatar name={e.fullName} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{e.fullName}</p>
                  <p className="text-xs text-slate-500">{e.department}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-red-600">{e.nightShiftsThisMonth} nights</p>
                  <p className="text-xs text-slate-400">+{Math.round(((e.nightShiftsThisMonth || 0) / Math.max(1, parseFloat(avgNight)) - 1) * 100)}% above avg</p>
                </div>
                <Badge variant="badge-danger">Needs Balancing</Badge>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card p-4 border-green-200 bg-green-50 flex items-center gap-3 text-green-800">
          <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
          <p className="text-sm font-medium">Night shifts and weekend duties are evenly distributed across all employees.</p>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Night shift distribution */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Night Shift Distribution vs Team Average</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={nightData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" name="Night Shifts" radius={[4, 4, 0, 0]}>
                {nightData.map((entry, i) => (
                  <Cell key={i} fill={entry.count > entry.avg * 1.5 ? '#ef4444' : entry.count > entry.avg ? '#f59e0b' : '#6366f1'} />
                ))}
              </Bar>
              <Bar dataKey="avg" name="Team Avg" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Fairness Score by Employee */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Priority 1: Fairness Score by Employee</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={fairnessData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="score" name="Fairness Score" radius={[4, 4, 0, 0]}>
                {fairnessData.map((entry, i) => (
                  <Cell key={i} fill={entry.score >= 85 ? '#10b981' : entry.score >= 70 ? '#f59e0b' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Employee list */}
      <div className="card overflow-hidden p-0">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="section-title">Workforce Fairness Breakdown (MongoDB)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Workload</th>
                <th>Night Balance</th>
                <th>Weekend Balance</th>
                <th>Preferences Matched</th>
                <th>Overall Fairness</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(emp => (
                <tr key={emp._id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={emp.fullName} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{emp.fullName}</p>
                        <p className="text-xs text-slate-400">{emp.department || 'General'}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{emp.fairnessScore?.workloadBalance || 80}%</span>
                      <span className="text-xs text-slate-400">({emp.weeklyHours || 40}h)</span>
                    </div>
                  </td>
                  <td>
                    <span className="text-sm font-medium">{emp.fairnessScore?.nightShiftBalance || 80}%</span>
                    <span className="text-xs text-slate-400 ml-1.5">({emp.nightShiftsThisMonth || 0} nights)</span>
                  </td>
                  <td>
                    <span className="text-sm font-medium">{emp.fairnessScore?.weekendBalance || 80}%</span>
                    <span className="text-xs text-slate-400 ml-1.5">({emp.weekendShiftsThisMonth || 0} wknds)</span>
                  </td>
                  <td>
                    <span className="text-sm font-medium text-primary-600">{emp.fairnessScore?.preferenceSatisfaction || 85}%</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-bold ${getFairnessColor(emp.fairnessScore?.overall || 80)}`}>
                        {emp.fairnessScore?.overall || 80}
                      </span>
                      <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${(emp.fairnessScore?.overall || 80) >= 80 ? 'bg-green-500' : 'bg-amber-500'}`}
                          style={{ width: `${emp.fairnessScore?.overall || 80}%` }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
