import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { adminService } from '@/features/admin/services/adminAPI';
import { useSuperAdmin } from '@/context/SuperAdminContext';
import { Shield, Plus } from 'lucide-react';

const AdminSuperAdminsPage = () => {
  const { admin: currentAdmin } = useSuperAdmin();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const { data, isLoading } = useQuery(['admin-super-admins'], () => adminService.getSuperAdmins());
  const admins = data?.data?.super_admins || [];

  const createMutation = useMutation((data) => adminService.createSuperAdmin(data), {
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-super-admins']);
      toast.success('Super admin created');
      setShowForm(false);
      setForm({ name: '', email: '', password: '' });
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed to create'),
  });

  const toggleMutation = useMutation((id) => adminService.toggleSuperAdmin(id), {
    onSuccess: () => { queryClient.invalidateQueries(['admin-super-admins']); toast.success('Status updated'); },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed to update'),
  });

  const handleCreate = (e) => {
    e.preventDefault();
    createMutation.mutate(form);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Shield size={22} style={{ marginRight: 8, color: 'var(--danger)' }} />
            Super Admins
          </h1>
          <p className="page-subtitle">Manage platform administrators</p>
        </div>
        <button className="btn btn-danger" onClick={() => setShowForm(true)}>
          <Plus size={15} /> Add Super Admin
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-header"><h5 className="card-header-title">New Super Admin</h5></div>
          <div className="card-body">
            <form onSubmit={handleCreate}>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Full Name *</label>
                  <input className="form-control" required value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Email *</label>
                  <input type="email" className="form-control" required value={form.email}
                    onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Password *</label>
                  <input type="password" className="form-control" required minLength={8} value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
                </div>
              </div>
              <div className="d-flex gap-2 mt-3">
                <button type="submit" className="btn btn-danger" disabled={createMutation.isLoading}>
                  {createMutation.isLoading ? 'Creating...' : 'Create'}
                </button>
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body p-0">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Last Login</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={5} className="text-center py-4">Loading...</td></tr>
              )}
              {admins.map(a => (
                <tr key={a.id}>
                  <td style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                    {a.name}
                    {a.id === currentAdmin?.id && (
                      <span className="badge bg-primary ms-2" style={{ fontSize: '0.65rem' }}>You</span>
                    )}
                  </td>
                  <td style={{ fontSize: '0.875rem' }}>{a.email}</td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                    {a.last_login_at ? new Date(a.last_login_at).toLocaleString() : 'Never'}
                  </td>
                  <td>
                    <span className={`badge ${a.is_active ? 'bg-success' : 'bg-danger'}`}>
                      {a.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    {a.id !== currentAdmin?.id && (
                      <button className={`btn btn-sm ${a.is_active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                        onClick={() => toggleMutation.mutate(a.id)}>
                        {a.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminSuperAdminsPage;
