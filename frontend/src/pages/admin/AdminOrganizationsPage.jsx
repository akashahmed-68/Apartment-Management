import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { adminService } from '@/features/admin/services/adminAPI';
import { formatCurrency } from '@/shared/utils/formatters';

const AdminOrganizationsPage = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('');

  const { data, isLoading } = useQuery(
    ['admin-organizations', search, planFilter],
    () => adminService.getOrganizations({ search, plan: planFilter }),
    { keepPreviousData: true }
  );
  const orgs = data?.data?.organizations || [];

  const toggleMutation = useMutation((id) => adminService.toggleOrganization(id), {
    onSuccess: () => { queryClient.invalidateQueries(['admin-organizations']); toast.success('Status updated'); },
    onError: () => toast.error('Failed to update'),
  });

  const planMutation = useMutation(({ id, plan }) => adminService.updateOrganizationPlan(id, plan), {
    onSuccess: () => { queryClient.invalidateQueries(['admin-organizations']); toast.success('Plan updated'); },
    onError: () => toast.error('Failed to update plan'),
  });

  const deleteMutation = useMutation((id) => adminService.deleteOrganization(id), {
    onSuccess: () => { queryClient.invalidateQueries(['admin-organizations']); toast.success('Organization deleted'); },
    onError: () => toast.error('Failed to delete'),
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Organizations</h1>
          <p className="page-subtitle">All registered organizations on the platform</p>
        </div>
      </div>

      <div className="card mb-3">
        <div className="card-body d-flex gap-2 flex-wrap">
          <input className="form-control" style={{ maxWidth: 260 }} placeholder="Search organizations..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <select className="form-select" style={{ maxWidth: 160 }}
            value={planFilter} onChange={e => setPlanFilter(e.target.value)}>
            <option value="">All Plans</option>
            <option value="free">Free</option>
            <option value="standard">Standard</option>
            <option value="premium">Premium</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="card-body p-0">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Plan</th>
                <th>Users</th>
                <th>Apartments</th>
                <th>Revenue</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={7} className="text-center py-4">Loading...</td></tr>
              )}
              {!isLoading && orgs.length === 0 && (
                <tr><td colSpan={7} className="text-center py-4" style={{ color: 'var(--gray-400)' }}>No organizations found</td></tr>
              )}
              {orgs.map(org => (
                <tr key={org.id}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{org.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{org.subdomain}</div>
                  </td>
                  <td>
                    <span className={`badge ${org.plan_name === 'Premium' ? 'bg-warning text-dark' : org.plan_name === 'Standard' ? 'bg-success' : 'bg-secondary'}`}>
                      {org.plan_name || 'Free'}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.875rem' }}>{org.user_count}</td>
                  <td style={{ fontSize: '0.875rem' }}>{org.apartment_count}</td>
                  <td style={{ fontSize: '0.875rem' }}>{formatCurrency(org.total_revenue)}</td>
                  <td>
                    <span className={`badge ${org.is_active ? 'bg-success' : 'bg-danger'}`}>
                      {org.is_active ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex gap-1 flex-wrap">
                      <button className={`btn btn-sm ${org.is_active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                        onClick={() => toggleMutation.mutate(org.id)}>
                        {org.is_active ? 'Suspend' : 'Activate'}
                      </button>
                      <button className={`btn btn-sm ${org.plan_name === 'Free' || !org.plan_name ? 'btn-outline-primary' : 'btn-outline-secondary'}`}
                        onClick={() => planMutation.mutate({ id: org.id, plan: org.plan_name === 'Free' || !org.plan_name ? 'Standard' : 'Free' })}>
                        {org.plan_name === 'Free' || !org.plan_name ? '→ Standard' : '→ Free'}
                      </button>
                      <button className="btn btn-sm btn-outline-danger"
                        onClick={() => { if (window.confirm('Delete this organization? This cannot be undone.')) deleteMutation.mutate(org.id); }}>
                        Delete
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

export default AdminOrganizationsPage;
