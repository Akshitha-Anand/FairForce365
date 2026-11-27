import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO } from 'date-fns';
import type { ShiftType, LeaveStatus, RequestStatus, ComplaintStatus, ComplaintPriority, EmployeeStatus } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string, fmt = 'MMM d, yyyy') {
  try { return format(parseISO(dateStr), fmt); } catch { return dateStr; }
}

export function formatTime(time: string) {
  const [h, m] = time.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, '0')} ${ampm}`;
}

export function getShiftBadgeClass(type: ShiftType): string {
  const map: Record<ShiftType, string> = {
    morning: 'badge-info',
    afternoon: 'badge-warning',
    night: 'badge-primary',
    off: 'badge-gray',
  };
  return map[type];
}

export function getShiftColor(type: ShiftType): { bg: string; text: string; border: string } {
  const map: Record<ShiftType, { bg: string; text: string; border: string }> = {
    morning:   { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' },
    afternoon: { bg: '#fffbeb', text: '#b45309', border: '#fde68a' },
    night:     { bg: '#eef2ff', text: '#4338ca', border: '#c7d2fe' },
    off:       { bg: '#f8fafc', text: '#64748b', border: '#e2e8f0' },
  };
  return map[type];
}

export function getShiftLabel(type: ShiftType): string {
  const map: Record<ShiftType, string> = { morning: 'Morning', afternoon: 'Afternoon', night: 'Night', off: 'Off' };
  return map[type];
}

export function getLeaveStatusBadge(status: LeaveStatus): string {
  const map: Record<LeaveStatus, string> = { pending: 'badge-warning', approved: 'badge-success', rejected: 'badge-danger' };
  return map[status];
}

export function getRequestStatusBadge(status: RequestStatus): string {
  const map: Record<RequestStatus, string> = { pending: 'badge-warning', approved: 'badge-success', rejected: 'badge-danger' };
  return map[status];
}

export function getComplaintStatusBadge(status: ComplaintStatus): string {
  const map: Record<ComplaintStatus, string> = { open: 'badge-danger', in_progress: 'badge-warning', resolved: 'badge-success' };
  return map[status];
}

export function getComplaintPriorityBadge(p: ComplaintPriority): string {
  const map: Record<ComplaintPriority, string> = { low: 'badge-gray', medium: 'badge-warning', high: 'badge-danger' };
  return map[p];
}

export function getEmployeeStatusBadge(status: EmployeeStatus): string {
  const map: Record<EmployeeStatus, string> = { active: 'badge-success', inactive: 'badge-gray', on_leave: 'badge-warning' };
  return map[status];
}

export function getFairnessColor(score: number): string {
  if (score >= 85) return 'text-green-600';
  if (score >= 70) return 'text-amber-600';
  return 'text-red-600';
}

export function getFairnessBarColor(score: number): string {
  if (score >= 85) return 'bg-green-500';
  if (score >= 70) return 'bg-amber-500';
  return 'bg-red-500';
}

export function humanizeCategory(cat: string): string {
  const map: Record<string, string> = {
    unfair_allocation: 'Unfair Shift Allocation',
    too_many_nights: 'Too Many Night Shifts',
    too_many_weekends: 'Too Many Weekend Shifts',
    insufficient_rest: 'Insufficient Rest Period',
    shift_changed_without_notice: 'Shift Changed Without Notice',
    leave_conflict: 'Leave Conflict',
    overtime_issue: 'Overtime Issue',
    other: 'Other',
  };
  return map[cat] || cat;
}

export function humanizeLeaveType(type: string): string {
  const map: Record<string, string> = {
    annual: 'Annual Leave', sick: 'Sick Leave', personal: 'Personal Leave',
    maternity: 'Maternity Leave', paternity: 'Paternity Leave', emergency: 'Emergency Leave',
  };
  return map[type] || type;
}

export function humanizeStatus(s: string): string {
  return s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

export function getAvatarColor(name: string): string {
  const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16'];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
}

export function getDayOfWeek(dateStr: string): string {
  try { return format(parseISO(dateStr), 'EEE'); } catch { return ''; }
}
