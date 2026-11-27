import React from 'react';
import { TrendingUp, Clock, Calendar, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { employees } from '../../data/mockData';
import { StatCard, FairnessBar, Badge } from '../../components/ui';

export default function EmployeeWorkload() {
  const DEMO_EMP_ID = 'emp-17';
  const emp = employees.find(e => e.id === DEMO_EMP_ID)!;

  const hoursData = [
    { week: 'W1', you: 40, team: 41.2 }, { week: 'W2', you: 38, team: 42.8 },
    { week: 'W3', you: 40, team: 40.5 }, { week: 'W4', you: 45, team: 43.1 },
  ];

  const shiftData = [
    { type: 'Morning', count: 12, avg: 10 },
    { type: 'Afternoon', count: 8, avg: 11 },
    { type: 'Night', count: 4, avg: 4 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">My Workload & Fairness</h1>
        <p className="page-subtitle">Track your hours and see how your schedule compares to your team.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Overall Fairness" value={`${emp.fairnessScore.overall}/100`} subtitle="Your score" iconColor="bg-primary-50 text-primary-600" />
        <StatCard title="Weekly Hours" value={`${emp.weeklyHours}h`} subtitle="Current week" iconColor={emp.weeklyHours > 40 ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'} />
        <StatCard title="Night Shifts" value={emp.nightShiftsThisMonth} subtitle="This month" iconColor="bg-indigo-50 text-indigo-600" />
        <StatCard title="Weekend Shifts" value={emp.weekendShiftsThisMonth} subtitle="This month" iconColor="bg-blue-50 text-blue-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <h3 className="section-title mb-4">Detailed Fairness Breakdown</h3>
          <div className="space-y-5">
            <FairnessBar score={emp.fairnessScore.workloadBalance} label="Workload Balance" />
            <FairnessBar score={emp.fairnessScore.nightShiftBalance} label="Night Shift Balance" />
            <FairnessBar score={emp.fairnessScore.weekendBalance} label="Weekend Balance" />
            <FairnessBar score={emp.fairnessScore.preferenceSatisfaction} label="Preference Satisfaction" />
          </div>
          <div className="mt-6 p-4 bg-primary-50 border border-primary-100 rounded-lg">
            <h4 className="text-sm font-semibold text-primary-800 mb-1">How is this calculated?</h4>
            <p className="text-xs text-primary-700">Your score compares your schedule against the team average. 100 means perfectly balanced. The AI scheduler continuously monitors this to ensure equitable distribution of difficult shifts.</p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <h3 className="section-title mb-4">Weekly Hours vs Team Average</h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={hoursData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="week" tick={{ fontSize: 10 }} />
                <YAxis domain={[35, 50]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="you" name="Your Hours" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="team" name="Team Avg" stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-5">
            <h3 className="section-title mb-4">Shift Distribution This Month</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={shiftData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis dataKey="type" type="category" tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" name="Your Shifts" fill="#6366f1" radius={[0, 4, 4, 0]} />
                <Bar dataKey="avg" name="Team Avg" fill="#cbd5e1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
