import React, { useState } from 'react';
import { Plus, Edit, Trash2, Power } from 'lucide-react';
import { shifts } from '../../data/mockData';
import { Button, Badge, Modal, Input, Select, ConfirmationDialog } from '../../components/ui';
import { getShiftBadgeClass, formatTime } from '../../utils/helpers';
import toast from 'react-hot-toast';
import type { Shift } from '../../types';

export default function HRShifts() {
  const [shiftList, setShiftList] = useState<Shift[]>(shifts);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const toggleActive = (id: string) => {
    setShiftList(prev => prev.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s));
    toast.success('Shift status updated');
  };

  const handleDelete = () => {
    if (deleteTarget) {
      setShiftList(prev => prev.filter(s => s.id !== deleteTarget));
      toast.success('Shift deleted');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Shift Management</h1>
          <p className="page-subtitle">Configure and manage workforce shift types</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>Create Shift</Button>
      </div>

      {/* Shift cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {shiftList.map(shift => (
          <div key={shift.id} className={`card p-5 border-l-4 transition-opacity ${!shift.isActive ? 'opacity-60' : ''}`} style={{ borderLeftColor: shift.color }}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">{shift.name} Shift</h3>
                  {!shift.isActive && <Badge variant="badge-gray">Inactive</Badge>}
                </div>
                <Badge variant={getShiftBadgeClass(shift.type)} className="mt-1">{shift.type}</Badge>
              </div>
              <div className="flex gap-1">
                <button className="btn-ghost p-1.5 rounded" aria-label="Edit shift"><Edit className="h-4 w-4" /></button>
                <button className="btn-ghost p-1.5 rounded" onClick={() => toggleActive(shift.id)} aria-label="Toggle active">
                  <Power className={`h-4 w-4 ${shift.isActive ? 'text-green-500' : 'text-slate-400'}`} />
                </button>
                <button className="btn-ghost p-1.5 rounded text-red-400 hover:text-red-600" onClick={() => setDeleteTarget(shift.id)} aria-label="Delete shift">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: shift.bgColor }}>
                <div className="text-center">
                  <p className="text-xs text-slate-500">Start Time</p>
                  <p className="text-lg font-bold" style={{ color: shift.color }}>{formatTime(shift.startTime)}</p>
                </div>
                <div className="text-slate-300 text-xl">→</div>
                <div className="text-center">
                  <p className="text-xs text-slate-500">End Time</p>
                  <p className="text-lg font-bold" style={{ color: shift.color }}>{formatTime(shift.endTime)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-50 rounded-lg p-2">
                  <p className="text-slate-400">Duration</p>
                  <p className="font-semibold text-slate-800">{shift.durationHours} hours</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-2">
                  <p className="text-slate-400">Required Staff</p>
                  <p className="font-semibold text-slate-800">{shift.requiredEmployees} employees</p>
                </div>
                <div className="col-span-2 bg-slate-50 rounded-lg p-2">
                  <p className="text-slate-400 mb-1">Departments</p>
                  <p className="font-semibold text-slate-800">{shift.departmentIds.length} departments assigned</p>
                </div>
              </div>

              {shift.requiredSkills.length > 0 && (
                <div>
                  <p className="text-xs text-slate-400 mb-1">Required Skills</p>
                  <div className="flex flex-wrap gap-1">
                    {shift.requiredSkills.map(s => <Badge key={s} variant="badge-warning">{s}</Badge>)}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Scheduling rules note */}
      <div className="card p-5 bg-primary-50 border-primary-200">
        <h3 className="text-sm font-semibold text-primary-800 mb-2">📋 Scheduling Rules Applied</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-primary-700">
          <div className="flex items-center gap-2"><span className="font-bold text-red-600">HARD</span> Maximum 48 hours per week</div>
          <div className="flex items-center gap-2"><span className="font-bold text-red-600">HARD</span> Minimum 11 hours rest between shifts</div>
          <div className="flex items-center gap-2"><span className="font-bold text-red-600">HARD</span> No scheduling on approved leave</div>
          <div className="flex items-center gap-2"><span className="font-bold text-amber-600">SOFT</span> Max 8 night shifts per month</div>
          <div className="flex items-center gap-2"><span className="font-bold text-amber-600">SOFT</span> Weekend shift rotation applied</div>
          <div className="flex items-center gap-2"><span className="font-bold text-amber-600">SOFT</span> Respect employee preferences</div>
        </div>
      </div>

      {/* Add shift modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Create New Shift" size="md">
        <div className="space-y-4">
          <Input id="shift-name" label="Shift Name" placeholder="e.g. Early Morning" />
          <div className="grid grid-cols-2 gap-3">
            <Input id="start-time" label="Start Time" type="time" />
            <Input id="end-time" label="End Time" type="time" />
          </div>
          <Select id="shift-type" label="Shift Type" options={[{ value: 'morning', label: 'Morning' }, { value: 'afternoon', label: 'Afternoon' }, { value: 'night', label: 'Night' }]} />
          <Input id="req-staff" label="Required Employees" type="number" placeholder="5" />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={() => { setAddOpen(false); toast.success('Shift created successfully'); }}>Create Shift</Button>
          </div>
        </div>
      </Modal>

      <ConfirmationDialog
        isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Delete Shift" message="Are you sure you want to delete this shift? This action cannot be undone." confirmText="Delete Shift"
      />
    </div>
  );
}
