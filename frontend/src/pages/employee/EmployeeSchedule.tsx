import React, { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import { api } from '../../services/api';
import { Button, Badge } from '../../components/ui';
import { getShiftColor, formatDate, getDayOfWeek, getShiftLabel } from '../../utils/helpers';
import type { ShiftType } from '../../types';
import toast from 'react-hot-toast';

export default function EmployeeSchedule() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Compute Monday of the current selected week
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

  const loadShifts = async () => {
    try {
      setLoading(true);
      const start = weekDates[0];
      const end = weekDates[6];
      const data = await api.getMyShifts(start, end);
      setShifts(data);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load schedule');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShifts();
  }, [weekOffset]);

  const getShiftForDate = (dateStr: string) => {
    return shifts.find(s => {
      const sDate = new Date(s.date).toISOString().split('T')[0];
      return sDate === dateStr;
    });
  };

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">My Schedule</h1>
          <p className="page-subtitle">View your real-time assigned shifts from HR and AI allocation</p>
        </div>
      </div>

      <div className="card p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setWeekOffset(p => p - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-semibold text-slate-800">
            {formatDate(weekDates[0], 'MMM d')} – {formatDate(weekDates[6], 'MMM d, yyyy')}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setWeekOffset(p => p + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setWeekOffset(0)}>This Week</Button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {weekDates.map(date => {
          const shift = getShiftForDate(date);
          const type: ShiftType = shift ? (shift.shiftType as ShiftType) : 'off';
          const colors = getShiftColor(type);
          const isToday = date === todayIso;

          return (
            <div
              key={date}
              className={`card p-4 flex items-center gap-4 transition-all ${
                isToday ? 'ring-2 ring-primary-500 shadow-md' : 'hover:border-primary-200'
              }`}
            >
              <div className="w-16 text-center flex-shrink-0">
                <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider">
                  {getDayOfWeek(date)}
                </p>
                <p className={`text-2xl font-bold ${isToday ? 'text-primary-600' : 'text-slate-800'}`}>
                  {new Date(date).getDate()}
                </p>
                {isToday && <Badge variant="badge-primary" className="mt-1 -ml-1 text-[10px]">Today</Badge>}
              </div>

              <div className="h-10 w-px bg-slate-100" />

              <div className="flex-1">
                {shift && type !== 'off' ? (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-lg font-bold" style={{ color: colors.text }}>
                        {shift.shiftName || getShiftLabel(type)} Shift
                      </p>
                      <div className="flex items-center gap-3 text-sm mt-1 text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" /> {shift.startTime} – {shift.endTime}
                        </span>
                        {shift.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" /> {shift.location}
                          </span>
                        )}
                        {shift.isAIGenerated && (
                          <Badge variant="badge-blue" className="text-[10px]">AI Allocated</Badge>
                        )}
                      </div>
                    </div>
                    <Badge variant="badge-gray">Status: {shift.status || 'Scheduled'}</Badge>
                  </div>
                ) : (
                  <div className="flex flex-col justify-center h-full text-slate-400">
                    <p className="text-lg font-semibold">Rest Day</p>
                    <p className="text-sm">No shift scheduled for this date.</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
