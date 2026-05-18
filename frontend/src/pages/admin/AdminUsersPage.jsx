import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { adminService } from '@/features/admin/services/adminAPI';

const AdminUsersPage = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const { data, isLoading } = useQuery(
    ['admin-users', search, roleFilter],
    () => adminService.getUsers({ search, role: roleFilter }),
    { keepPreviousData: true }
  );
  const users = data?.data?.users || [];

  const roleMutation = useMutation(({ id, role }) => adminService.updateUserRole(id, role), {
    onSuccess: () => { queryClient.invalidateQueries(['admin-users']); toast.success('Role updated'); },
    onError: () => toast.error('Failed to update role'),
  });

  const toggleMutation = useMutation((id) => adminService.toggleUser(id), {
    onSuccess: () => { queryClient.invalidateQueries(['admin-users']); toast.success('User status updated'); },
    onError: () => toast.error('Failed to update'),
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">All Users</h1>
          <p className="page-subtitle">Every user across all organizations</p>
        </div>
      </div>

      <div className="card mb-3">
        <div className="card-body d-flex gap-2 flex-wrap">
          <input className="form-control" style={{ maxWidth: 260 }} placeholder="Search users..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <select className="form-select" style={{ maxWidth: 160 }}
            value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            <option value="owner">Owner</option>
            <option value="manager">Manager</option>
            <option value="resident">Resident</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="card-body p-0">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>User</th>
                <th>Organization</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={5} className="text-center py-4">Loading...</td></tr>
              )}
              {!isLoading && users.length === 0 && (
                <tr><td colSpan={5} className="text-center py-4" style={{ color: 'var(--gray-400)' }}>No users found</td></tr>
              )}
              {users.map(user => (
                <tr key={user.id}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{user.email}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.875rem' }}>{user.tenant_name}</div>
                    <span className={`badge ${user.plan === 'Premium' ? 'bg-warning text-dark' : user.plan === 'Standard' ? 'bg-success' : 'bg-secondary'}`} style={{ fontSize: '0.65rem' }}>
                      {user.plan || 'Free'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${user.role === 'owner' ? 'bg-primary' : user.role === 'manager' ? 'bg-info' : 'bg-secondary'}`}>
                      {user.role || 'resident'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${user.is_active ? 'bg-success' : 'bg-danger'}`}>
                      {user.is_active ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-secondary"
                        onClick={() => roleMutation.mutate({ id: user.id, role: user.role === 'owner' ? 'resident' : 'owner' })}>
                        → {user.role === 'owner' ? 'Resident' : 'Owner'}
                      </button>
                      <button className={`btn btn-sm ${user.is_active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                        onClick={() => toggleMutation.mutate(user.id)}>
                        {user.is_active ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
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

export default AdminUsersPage;
