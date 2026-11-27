import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { orgSettings as initialSettings } from '../../data/mockData';
import { Button, Input, Checkbox } from '../../components/ui';
import toast from 'react-hot-toast';

export default function HRSettings() {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    toast.success('Settings saved successfully');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="page-title">Organization Settings</h1>
        <p className="page-subtitle">Configure scheduling rules and constraints for the AI engine.</p>
      </div>

      <div className="card p-6">
        <h3 className="text-base font-bold text-slate-900 mb-4 border-b pb-2">General Information</h3>
        <div className="max-w-md">
          <Input 
            label="Organization Name" 
            value={settings.organizationName} 
            onChange={e => setSettings({...settings, organizationName: e.target.value})} 
          />
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-base font-bold text-slate-900 mb-4 border-b pb-2 text-red-600">Hard Constraints (Mandatory)</h3>
        <p className="text-xs text-slate-500 mb-5">These rules cannot be violated by the scheduling engine under any circumstances.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input 
            type="number"
            label="Maximum Weekly Hours" 
            value={settings.maxWeeklyHours} 
            onChange={e => setSettings({...settings, maxWeeklyHours: parseInt(e.target.value)})} 
            description="Legal maximum working hours per week."
          />
          <Input 
            type="number"
            label="Minimum Rest Between Shifts (Hours)" 
            value={settings.minRestHoursBetweenShifts} 
            onChange={e => setSettings({...settings, minRestHoursBetweenShifts: parseInt(e.target.value)})} 
          />
          <Input 
            type="number"
            label="Maximum Consecutive Shifts" 
            value={settings.maxConsecutiveShifts} 
            onChange={e => setSettings({...settings, maxConsecutiveShifts: parseInt(e.target.value)})} 
          />
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-base font-bold text-slate-900 mb-4 border-b pb-2 text-amber-600">Soft Constraints (Optimization)</h3>
        <p className="text-xs text-slate-500 mb-5">The AI will attempt to satisfy these rules to maximize fairness, but may violate them if staffing requires it.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Input 
            type="number"
            label="Max Night Shifts Per Month (Target)" 
            value={settings.maxNightShiftsPerMonth} 
            onChange={e => setSettings({...settings, maxNightShiftsPerMonth: parseInt(e.target.value)})} 
          />
          <Input 
            type="number"
            label="Overtime Threshold (Hours)" 
            value={settings.overtimeThresholdHours} 
            onChange={e => setSettings({...settings, overtimeThresholdHours: parseInt(e.target.value)})} 
            description="Hours after which work is considered overtime."
          />
        </div>

        <div className="space-y-4">
          <Checkbox 
            label="Enable Weekend Shift Balancing" 
            checked={settings.weekendShiftBalancing} 
            onChange={v => setSettings({...settings, weekendShiftBalancing: v})} 
            description="The algorithm will prioritize employees who haven't worked recent weekends."
          />
        </div>
        
        <div className="mt-6 pt-6 border-t border-slate-100">
          <label className="label mb-2">Employee Preference Weight (0-100%)</label>
          <div className="flex items-center gap-4">
            <input 
              type="range" min="0" max="100" 
              value={settings.preferenceWeight} 
              onChange={e => setSettings({...settings, preferenceWeight: parseInt(e.target.value)})}
              className="flex-1 accent-primary-600"
            />
            <span className="font-bold text-slate-700 w-12">{settings.preferenceWeight}%</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Higher value means the AI will strongly favor giving employees their preferred shifts, potentially at the cost of strict fairness metrics.</p>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={() => setSettings(initialSettings)}>Discard Changes</Button>
        <Button icon={<Save className="h-4 w-4" />} onClick={handleSave} loading={loading}>Save Settings</Button>
      </div>
    </div>
  );
}
