import React, { useState, useEffect } from 'react';
import { Save, CheckCircle } from 'lucide-react';
import { api } from '../../services/api';
import { Button, Checkbox, Select, AlertBanner } from '../../components/ui';
import toast from 'react-hot-toast';

export default function EmployeePreferences() {
  const [prefs, setPrefs] = useState({
    firstPreference: 'morning',
    secondPreference: 'afternoon',
    thirdPreference: 'night',
    avoidConsecutiveNights: true,
    avoidWeekends: false,
    avoidOvertime: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.getMyPreferences();
        if (data?.preferences) {
          setPrefs({
            firstPreference: data.preferences.firstPreference || 'morning',
            secondPreference: data.preferences.secondPreference || 'afternoon',
            thirdPreference: data.preferences.thirdPreference || 'night',
            avoidConsecutiveNights: data.preferences.avoidConsecutiveNights ?? true,
            avoidWeekends: data.preferences.avoidWeekends ?? false,
            avoidOvertime: data.preferences.avoidOvertime ?? false,
          });
        }
      } catch {
        // Keep defaults
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateMyPreferences(prefs);
      toast.success('Preferences saved to MongoDB! AI scheduler will apply these.');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const SHIFTS = [
    { value: 'morning', label: 'Morning (06:00 - 14:00)' },
    { value: 'afternoon', label: 'Afternoon (14:00 - 22:00)' },
    { value: 'night', label: 'Night (22:00 - 06:00)' },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="page-title">My Preferences (Priority 3)</h1>
        <p className="page-subtitle">Set your ideal working conditions. The AI scheduler considers these after satisfying Priority 1 (Fairness) and Priority 2 (Conflict Compliance).</p>
      </div>

      <AlertBanner
        type="info"
        title="AI Multi-Priority Optimization Notice"
        message="Your preferences are evaluated as Priority 3. If a shift choice violates Priority 1 (fairness balance) or Priority 2 (rest period requirements), the AI engine will assign the next best alternative."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="section-title mb-4 border-b pb-2">Shift Type Preferences</h3>
          <div className="space-y-4">
            <Select
              label="1st Preference (Primary)"
              options={SHIFTS}
              value={prefs.firstPreference}
              onChange={e => setPrefs({ ...prefs, firstPreference: e.target.value as any })}
            />
            <Select
              label="2nd Preference (Secondary)"
              options={SHIFTS}
              value={prefs.secondPreference}
              onChange={e => setPrefs({ ...prefs, secondPreference: e.target.value as any })}
            />
            <Select
              label="3rd Preference (Tertiary)"
              options={SHIFTS}
              value={prefs.thirdPreference}
              onChange={e => setPrefs({ ...prefs, thirdPreference: e.target.value as any })}
            />
          </div>
        </div>

        <div className="card p-6">
          <h3 className="section-title mb-4 border-b pb-2">Individual Constraints</h3>
          <p className="text-xs text-slate-500 mb-4">Toggle constraints that FairForce AI must respect during allocation.</p>
          <div className="space-y-4">
            <Checkbox
              label="Avoid consecutive night shifts"
              checked={prefs.avoidConsecutiveNights}
              onChange={v => setPrefs({ ...prefs, avoidConsecutiveNights: v })}
            />
            <Checkbox
              label="Avoid weekend shifts when possible"
              checked={prefs.avoidWeekends}
              onChange={v => setPrefs({ ...prefs, avoidWeekends: v })}
            />
            <Checkbox
              label="Avoid overtime hours"
              checked={prefs.avoidOvertime}
              onChange={v => setPrefs({ ...prefs, avoidOvertime: v })}
            />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="section-title mb-4 border-b pb-2">Weekly Availability</h3>
        <p className="text-xs text-slate-500 mb-4">Indicate your availability for weekly scheduling. For specific dates off, submit a Leave request.</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
            <div key={day} className="text-center">
              <div className="font-semibold text-sm text-slate-700 mb-2">{day}</div>
              <select className="w-full text-xs p-1.5 border border-slate-200 rounded outline-none focus:border-primary-400 bg-white" defaultValue="available">
                <option value="preferred">Preferred</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Button icon={<Save className="h-4 w-4" />} onClick={handleSave} disabled={saving || loading}>
          {saving ? 'Saving to Database...' : 'Save Preferences to MongoDB'}
        </Button>
      </div>
    </div>
  );
}
