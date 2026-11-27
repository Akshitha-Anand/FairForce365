import React, { useState, useEffect } from 'react';
import { Check, Bell } from 'lucide-react';
import { api } from '../../services/api';
import { Button } from '../../components/ui';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function EmployeeNotifications() {
  const [notifs, setNotifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await api.getNotifications();
      setNotifs(data);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      await api.markAllRead();
      setNotifs(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update notifications');
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await api.markRead(id);
      setNotifs(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch {
      // silently handle
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Real-time alerts on your shift swaps, schedules, and leaves</p>
        </div>
        {notifs.some(n => !n.isRead) && (
          <Button variant="secondary" size="sm" onClick={markAllRead}>Mark all as read</Button>
        )}
      </div>

      <div className="card p-0 divide-y divide-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading notifications...</div>
        ) : notifs.length === 0 ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-2">
            <Bell className="h-8 w-8 text-slate-300" />
            <p className="font-semibold text-slate-700">You're all caught up!</p>
            <p className="text-xs text-slate-400">No new notifications at this time.</p>
          </div>
        ) : (
          notifs.map(n => (
            <div
              key={n._id}
              className={`p-4 sm:p-5 flex gap-4 transition-colors cursor-pointer ${
                !n.isRead ? 'bg-primary-50/50 hover:bg-primary-50' : 'hover:bg-slate-50'
              }`}
              onClick={() => !n.isRead && markAsRead(n._id)}
            >
              <div
                className={`mt-1 h-2.5 w-2.5 rounded-full flex-shrink-0 ${
                  n.type === 'success'
                    ? 'bg-green-500'
                    : n.type === 'warning'
                    ? 'bg-amber-500'
                    : n.type === 'error'
                    ? 'bg-red-500'
                    : 'bg-blue-500'
                }`}
              />
              <div className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <p className="font-semibold text-slate-900">{n.title}</p>
                  <span className="text-xs text-slate-400 whitespace-nowrap">
                    {formatDate(n.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-1">{n.message}</p>
              </div>
              {!n.isRead && (
                <button
                  className="self-center p-2 text-primary-600 hover:bg-primary-100 rounded-full transition-colors"
                  title="Mark as read"
                  onClick={e => {
                    e.stopPropagation();
                    markAsRead(n._id);
                  }}
                >
                  <Check className="h-4 w-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
