import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { SearchInput, Select, Button, Badge, Avatar, Tabs, Pagination, EmptyState, Modal, Input } from '../../components/ui';
import { getEmployeeStatusBadge, getShiftBadgeClass, getFairnessColor, humanizeStatus } from '../../utils/helpers';
import toast from 'react-hot-toast';
import type { EmployeeStatus } from '../../types';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'OnLeave', label: 'On Leave' },
];

export default function HREmployees() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  // Add employee modal state
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    employeeId: '', fullName: '', email: '', password: '',
    phone: '', department: '', designation: '', role: 'Employee',
  });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const data = await api.getEmployees();
      setEmployees(data);
    } catch (e: any) {
      toast.error(e.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => employees.filter(e => {
    if (search && !e.fullName?.toLowerCase().includes(search.toLowerCase()) &&
        !e.employeeId?.toLowerCase().includes(search.toLowerCase())) return false;
    if (status !== 'all' && e.employmentStatus !== status) return false;
    return true;
  }), [employees, search, status]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleAdd = async () => {
    if (!form.employeeId || !form.fullName || !form.email || !form.password) {
      toast.error('Employee ID, Name, Email and Password are required');
      return;
    }
    setSaving(true);
    try {
      await api.createEmployee(form);
      toast.success(`Employee ${form.fullName} added successfully`);
      setAddOpen(false);
      setForm({ employeeId: '', fullName: '', email: '', password: '', phone: '', department: '', designation: '', role: 'Employee' });
      load();
    } catch (e: any) {
      toast.error(e.message || 'Failed to add employee');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Remove ${name}? This cannot be undone.`)) return;
    try {
      await api.deleteEmployee(id);
      toast.success(`${name} removed`);
      load();
    } catch (e: any) {
      toast.error(e.message || 'Failed to remove employee');
    }
  };

  const handleToggleStatus = async (emp: any) => {
    const newStatus = emp.employmentStatus === 'Active' ? 'Inactive' : 'Active';
    try {
      await api.setEmployeeStatus(emp._id, newStatus);
      toast.success(`${emp.fullName} set to ${newStatus}`);
      load();
    } catch (e: any) {
      toast.error(e.message || 'Failed to update status');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">{employees.length} employees in the system</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>Add Employee</Button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name or ID..." className="flex-1 min-w-48" />
          <Select id="status-filter" options={STATUS_OPTIONS} value={status} onChange={e => setStatus(e.target.value)} className="w-36" />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th><th>ID</th><th>Department</th><th>Designation</th>
                <th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : paginated.length === 0 ? (
                <tr><td colSpan={6}><EmptyState title="No employees found" description="Try adjusting your search or add one." /></td></tr>
              ) : paginated.map(emp => (
                <tr key={emp._id} className="cursor-pointer" onClick={() => navigate(`/hr/employees/${emp._id}`)}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={emp.fullName} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{emp.fullName}</p>
                        <p className="text-xs text-slate-400">{emp.email}</p>
                      </div>
                    </div>
                  </td>
                  <td><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{emp.employeeId}</code></td>
                  <td><span className="text-sm">{emp.department || '—'}</span></td>
                  <td><span className="text-sm text-slate-600">{emp.designation || '—'}</span></td>
                  <td>
                    <Badge variant={emp.employmentStatus === 'Active' ? 'badge-green' : 'badge-red'}>
                      {emp.employmentStatus}
                    </Badge>
                  </td>
                  <td onClick={e => e.stopPropagation()}>
                    <div className="flex items-center gap-1">
                      <button onClick={() => navigate(`/hr/employees/${emp._id}`)} className="btn-ghost btn-sm p-1.5 rounded" title="View"><Eye className="h-4 w-4" /></button>
                      <button onClick={() => handleToggleStatus(emp)} className="btn-ghost btn-sm p-1.5 rounded text-amber-600" title="Toggle status"><Edit className="h-4 w-4" /></button>
                      <button onClick={() => handleDelete(emp._id, emp.fullName)} className="btn-ghost btn-sm p-1.5 rounded text-red-500" title="Remove"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-4">
          <Pagination current={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
        </div>
      </div>

      {/* Add Employee Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New Employee" size="md">
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
            The employee will log in with the email and password you set here.
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Employee ID *" value={form.employeeId} onChange={e => setForm(f => ({ ...f, employeeId: e.target.value }))} placeholder="FF-1001" />
            <Input label="Full Name *" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} placeholder="John Doe" />
          </div>
          <Input label="Email *" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="john@company.com" />
          <Input label="Password *" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Minimum 6 characters" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91-9876543210" />
            <Input label="Department" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="Engineering" />
          </div>
          <Input label="Designation" value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))} placeholder="Software Engineer" />
          <Select
            id="role-select"
            label="Role"
            options={[{ value: 'Employee', label: 'Employee' }, { value: 'Admin', label: 'HR Admin' }]}
            value={form.role}
            onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
          />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={saving}>{saving ? 'Adding...' : 'Add Employee'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
