import React, { useState } from 'react';
import { Mail, Phone, Building, Calendar, Edit, Save } from 'lucide-react';
import { employees } from '../../data/mockData';
import { Avatar, Button, Input, Badge } from '../../components/ui';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function EmployeeProfile() {
  const DEMO_EMP_ID = 'emp-17';
  const emp = employees.find(e => e.id === DEMO_EMP_ID)!;

  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    phone: emp.phone,
    address: '123 Main St, Tech Park, Chennai',
    emergencyContact: 'Sarah Fernandez (Spouse) - +91 98765 43210'
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setSaving(false);
    setIsEditing(false);
    toast.success('Profile updated successfully');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal information</p>
        </div>
        {!isEditing ? (
          <Button variant="secondary" icon={<Edit className="h-4 w-4" />} onClick={() => setIsEditing(true)}>Edit Profile</Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button icon={<Save className="h-4 w-4" />} onClick={handleSave} loading={saving}>Save Changes</Button>
          </div>
        )}
      </div>

      <div className="card p-6">
        <div className="flex items-start gap-6">
          <Avatar name={emp.name} size="lg" className="h-20 w-20 text-2xl" />
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-slate-900">{emp.name}</h2>
            <p className="text-slate-500 text-lg mb-3">{emp.role}</p>
            <div className="flex flex-wrap gap-4 text-sm text-slate-600">
              <span className="flex items-center gap-2"><Building className="h-4 w-4 text-slate-400" /> {emp.departmentName}</span>
              <span className="flex items-center gap-2"><Calendar className="h-4 w-4 text-slate-400" /> Joined {formatDate(emp.joinDate)}</span>
              <span className="flex items-center gap-2"><span className="font-semibold px-2 py-0.5 bg-slate-100 rounded text-slate-700">ID: {emp.employeeId}</span></span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="section-title mb-4 border-b pb-2">Contact Information</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Email Address (Work)</label>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded border border-slate-100 text-slate-700">
                <Mail className="h-4 w-4 text-slate-400" /> {emp.email}
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Phone Number</label>
              {isEditing ? (
                <Input value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} icon={<Phone className="h-4 w-4" />} />
              ) : (
                <div className="flex items-center gap-2 p-2 bg-slate-50 rounded border border-slate-100 text-slate-700">
                  <Phone className="h-4 w-4 text-slate-400" /> {profile.phone}
                </div>
              )}
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Home Address</label>
              {isEditing ? (
                <Input value={profile.address} onChange={e => setProfile({...profile, address: e.target.value})} />
              ) : (
                <div className="p-2 bg-slate-50 rounded border border-slate-100 text-slate-700">{profile.address}</div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="section-title mb-4 border-b pb-2">Emergency Contact</h3>
            {isEditing ? (
              <Input value={profile.emergencyContact} onChange={e => setProfile({...profile, emergencyContact: e.target.value})} />
            ) : (
              <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-slate-800 text-sm font-medium">
                {profile.emergencyContact}
              </div>
            )}
          </div>

          <div className="card p-6">
            <h3 className="section-title mb-4 border-b pb-2">Skills & Certifications</h3>
            <div className="flex flex-wrap gap-2">
              {emp.skills.map(s => <Badge key={s} variant="badge-primary">{s}</Badge>)}
            </div>
            <p className="text-xs text-slate-400 mt-3">Contact HR to add or update your certified skills.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
