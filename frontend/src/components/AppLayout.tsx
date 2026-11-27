import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Clock, Calendar, FileText, ArrowLeftRight,
  BarChart3, AlertCircle, LineChart, Cpu, Settings, Menu, X,
  Bell, Search, ChevronDown, LogOut, User as UserIcon,
  Home, CalendarDays, Clipboard, Sliders, Activity, MessageSquare, BellRing, UserCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Avatar, Badge } from './ui';
import { notifications } from '../data/mockData';
import { cn } from '../utils/helpers';

// ─── HR Navigation ─────────────────────────────────────────────────────────
const HR_NAV = [
  { to: '/hr/dashboard',      icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/hr/employees',      icon: Users,           label: 'Employees' },
  { to: '/hr/shifts',         icon: Clock,           label: 'Shifts' },
  { to: '/hr/schedule',       icon: Calendar,        label: 'Schedule' },
  { to: '/hr/leave',          icon: FileText,        label: 'Leave Management' },
  { to: '/hr/shift-requests', icon: ArrowLeftRight,  label: 'Shift Requests' },
  { to: '/hr/fairness',       icon: BarChart3,       label: 'Workload & Fairness' },
  { to: '/hr/complaints',     icon: AlertCircle,     label: 'Complaints' },
  { to: '/hr/analytics',      icon: LineChart,       label: 'Analytics' },
  { to: '/hr/ai-scheduler',   icon: Cpu,             label: 'AI Scheduler' },
  { to: '/hr/settings',       icon: Settings,        label: 'Settings' },
];

// ─── Employee Navigation ────────────────────────────────────────────────────
const EMP_NAV = [
  { to: '/employee/dashboard',      icon: Home,         label: 'Dashboard' },
  { to: '/employee/schedule',       icon: CalendarDays, label: 'My Schedule' },
  { to: '/employee/leave',          icon: FileText,     label: 'My Leave' },
  { to: '/employee/shift-requests', icon: ArrowLeftRight,label: 'Shift Requests' },
  { to: '/employee/preferences',    icon: Sliders,      label: 'My Preferences' },
  { to: '/employee/workload',       icon: Activity,     label: 'My Workload' },
  { to: '/employee/complaints',     icon: MessageSquare,label: 'Complaints' },
  { to: '/employee/notifications',  icon: BellRing,     label: 'Notifications' },
  { to: '/employee/profile',        icon: UserCircle,   label: 'Profile' },
];

function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-4 py-3.5">
      <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1" />
          <circle cx="12" cy="12" r="3" strokeWidth="2" />
        </svg>
      </div>
      <div>
        <span className="font-bold text-slate-900 text-base leading-none">FairForce<span className="text-primary-600">365</span></span>
        <p className="text-[9px] text-slate-400 leading-none mt-0.5">Fair shifts. Better workdays.</p>
      </div>
    </div>
  );
}

interface SidebarNavProps { nav: typeof HR_NAV; onClose?: () => void; }
function SidebarNav({ nav, onClose }: SidebarNavProps) {
  return (
    <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
      {nav.map(item => (
        <NavLink
          key={item.to} to={item.to}
          onClick={onClose}
          className={({ isActive }) => cn('sidebar-link', isActive && 'active')}
        >
          <item.icon className="h-4 w-4 flex-shrink-0" />
          <span className="truncate">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

interface AppLayoutProps { children: React.ReactNode; }
export function AppLayout({ children }: AppLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState('');

  const nav = user?.role === 'hr' ? HR_NAV : EMP_NAV;
  const unread = notifications.filter(n => !n.isRead && (n.userId === user?.role || n.userId === user?.id)).length;

  const pageTitle = [...HR_NAV, ...EMP_NAV].find(n => location.pathname.startsWith(n.to))?.label || 'Dashboard';

  const handleLogout = () => { logout(); navigate('/login'); };

  const userNotifs = notifications.filter(n => n.userId === user?.role || n.userId === user?.id).slice(0, 6);

  return (
    <div className="flex h-screen bg-surface-50 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 w-60 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto',
        sidebarOpen ? 'translate-x-0 animate-slide-in' : '-translate-x-full'
      )}>
        <div className="flex items-center justify-between border-b border-slate-100">
          <Logo />
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 mr-2 rounded text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-3 py-3 border-b border-slate-100">
          <div className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider', user?.role === 'hr' ? 'bg-primary-50 text-primary-700' : 'bg-green-50 text-green-700')}>
            {user?.role === 'hr' ? '🔧 HR Admin' : '👤 Employee'}
          </div>
        </div>

        <SidebarNav nav={nav} onClose={() => setSidebarOpen(false)} />

        {/* User info at bottom */}
        <div className="border-t border-slate-100 p-3">
          <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors">
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center gap-4 px-4 flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100">
            <Menu className="h-5 w-5" />
          </button>

          <h1 className="font-semibold text-slate-800 text-sm hidden sm:block">{pageTitle}</h1>

          <div className="flex-1" />

          {/* Search */}
          <div className="relative hidden md:block">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search employees, shifts..."
              className="pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-slate-50 w-56 focus:outline-none focus:border-primary-400 focus:bg-white focus:w-72 transition-all"
            />
          </div>

          {/* Notifications */}
          <div className="relative">
            <button onClick={() => { setNotifOpen(p => !p); setProfileOpen(false); }} className="relative p-1.5 rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute top-0.5 right-0.5 h-4 w-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">{unread}</span>}
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-10 w-80 bg-white border border-slate-200 rounded-xl shadow-modal z-50 animate-fade-in overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">Notifications</span>
                  {unread > 0 && <span className="badge badge-primary">{unread} new</span>}
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                  {userNotifs.map(n => (
                    <div key={n.id} className={cn('px-4 py-3 hover:bg-slate-50 cursor-pointer', !n.isRead && 'bg-primary-50/40')}>
                      <div className="flex items-start gap-2.5">
                        <div className={cn('mt-0.5 h-2 w-2 rounded-full flex-shrink-0', { success: 'bg-green-500', warning: 'bg-amber-500', error: 'bg-red-500', info: 'bg-blue-500' }[n.type])} />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-2 border-t border-slate-100">
                  <button onClick={() => { navigate(user?.role === 'hr' ? '/hr/dashboard' : '/employee/notifications'); setNotifOpen(false); }} className="text-xs text-primary-600 hover:underline">View all notifications</button>
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative">
            <button onClick={() => { setProfileOpen(p => !p); setNotifOpen(false); }} className="flex items-center gap-2 hover:bg-slate-100 rounded-lg px-2 py-1.5 transition-colors">
              <Avatar name={user?.name || ''} size="sm" />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-slate-900 leading-none">{user?.name}</p>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-none capitalize">{user?.role === 'hr' ? 'HR Admin' : 'Employee'}</p>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>
            {profileOpen && (
              <div className="absolute right-0 top-10 w-48 bg-white border border-slate-200 rounded-xl shadow-modal z-50 animate-fade-in overflow-hidden">
                <div className="px-3 py-3 border-b border-slate-100">
                  <p className="text-xs font-semibold text-slate-900">{user?.name}</p>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
                <div className="p-1.5">
                  <button onClick={() => { navigate(user?.role === 'employee' ? '/employee/profile' : '/hr/settings'); setProfileOpen(false); }} className="w-full flex items-center gap-2 px-2.5 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">
                    <UserIcon className="h-4 w-4" /> Profile
                  </button>
                  <button onClick={handleLogout} className="w-full flex items-center gap-2 px-2.5 py-1.5 text-sm text-red-500 hover:bg-red-50 rounded-lg">
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 max-w-screen-xl mx-auto animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
