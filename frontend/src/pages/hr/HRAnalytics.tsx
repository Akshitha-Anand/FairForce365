import React from 'react';
import { Download, RefreshCcw } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';
import { analyticsData } from '../../data/mockData';
import { Button, StatCard } from '../../components/ui';

export default function HRAnalytics() {
  const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Analytics & Reports</h1>
          <p className="page-subtitle">Comprehensive insights into workforce metrics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={<RefreshCcw className="h-4 w-4" />} size="sm">Refresh Data</Button>
          <Button icon={<Download className="h-4 w-4" />} size="sm">Export Report</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Overtime" value="89h" subtitle="This month" trend={{ value: '+12%', positive: false }} />
        <StatCard title="Avg Leave Rate" value="4.2%" subtitle="Of workforce daily" trend={{ value: '-0.5%', positive: true }} />
        <StatCard title="Preference Met" value="82%" subtitle="First/second choice" trend={{ value: '+5%', positive: true }} />
        <StatCard title="Shift Changes" value="24" subtitle="Requested this month" trend={{ value: '+2', positive: false }} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <h3 className="section-title mb-4">Leave Trends (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={analyticsData.monthlyLeave} margin={{ left: -20 }}>
              <defs>
                <linearGradient id="colorLeave" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Area type="monotone" dataKey="count" name="Leave Days" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorLeave)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-4">Overtime by Department</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={analyticsData.overtimeByDept} dataKey="hours" nameKey="dept" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }: any) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}>
                {analyticsData.overtimeByDept.map((entry, i) => (
                  <Cell key={entry.dept} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value} hours`, 'Overtime']} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5 lg:col-span-2">
          <h3 className="section-title mb-4">Weekly Average Hours Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analyticsData.weeklyHoursData} margin={{ left: -20, top: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[38, 46]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Line type="monotone" dataKey="avg" name="Avg Hours/Wk" stroke="#6366f1" strokeWidth={3} dot={{ r: 6, fill: '#6366f1', strokeWidth: 2, stroke: 'white' }} activeDot={{ r: 8 }} />
              {/* Reference line for max hours could go here */}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
