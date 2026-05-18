import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { Building2, Users, Shield } from 'lucide-react';
import { apiClient } from '@/shared/utils/api';
import { usePlatformAdmin } from '@/context/PlatformAdminContext';

const PlatformAdminDashboard = () => {
  const { admin, logout } = usePlatformAdmin();
  const { data, isLoading } = useQuery(
    ['platform-admin-orgs'],
    () => apiClient.get('/platform-admin/organizations'),
    { staleTime: 2 * 60 * 1000 }
  );
  const orgs = data?.data?.organizations || [];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)' }}>
      {/* Header */}
      <div style={{ background: '#1e3a5f', color: '#fff', padding: '1rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="d-flex align-items-center gap-2">
          <Shield size={20} style={{ color: '#60a5fa' }} />
          <span style={{ fontWeight: 700 }}>Platform Admin</span>
        </div>
        <div className="d-flex align-items-center gap-3">
          <span style={{ fontSize: '0.875rem', opacity: 0.8 }}>{admin?.email}</span>
          <button className="btn btn-sm btn-outline-light" onClick={logout}>Logout</button>
        </div>
      </div>

      <div style={{ padding: '2rem', maxWidth: 1200, margin: '0 auto' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Organizations</h1>
        <p style={{ color: 'var(--gray-500)', marginBottom: '2rem' }}>Read-only view of all organizations</p>

        {isLoading ? (
          <div className="text-center py-5">Loading...</div>
        ) : (
          <div className="card">
            <div className="card-body p-0">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Organization</th>
                    <th>Plan</th>
                    <th>Users</th>
                    <th>Apartments</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orgs.map(org => (
                    <tr key={org.id}>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{org.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{org.subdomain}</div>
                      </td>
                      <td style={{ fontSize: '0.875rem' }}>{org.plan_name || 'Free'}</td>
                      <td style={{ fontSize: '0.875rem' }}>{org.user_count}</td>
                      <td style={{ fontSize: '0.875rem' }}>{org.apartment_count}</td>
                      <td>
                        <span className={`badge ${org.is_active ? 'bg-success' : 'bg-danger'}`}>
                          {org.is_active ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td>
                        <Link to={`/platform-admin/organizations/${org.id}/users`}
                          className="btn btn-sm btn-outline-primary">
                          <Users size={13} /> View Users
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {orgs.length === 0 && (
                    <tr><td colSpan={6} className="text-center py-4" style={{ color: 'var(--gray-400)' }}>No organizations found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlatformAdminDashboard;
