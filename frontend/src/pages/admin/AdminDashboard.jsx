import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { Building2, Users, DollarSign, TrendingUp, Shield, Activity } from 'lucide-react';
import { adminService } from '@/features/admin/services/adminAPI';
import { formatCurrency } from '@/shared/utils/formatters';

const StatCard = ({ icon: Icon, value, label, colorClass }) => (
  <div className="stat-card">
    <div className={`stat-card-icon ${colorClass}`}>
      <Icon size={22} />
    </div>
    <div className="stat-card-value">{value}</div>
    <div className="stat-card-label">{label}</div>
  </div>
);

const AdminDashboard = () => {
  const { data, isLoading } = useQuery(['admin-stats'], () => adminService.getStats());
  const stats = data?.data || {};

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Shield size={28} style={{ marginRight: 8, color: 'var(--danger)' }} />
            Super Admin Dashboard
          </h1>
          <p className="page-subtitle">Platform-wide statistics and management</p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <StatCard icon={Building2} value={stats.total_organizations || 0} label="Total Organizations" colorClass="primary" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard icon={Activity} value={stats.active_organizations || 0} label="Active Organizations" colorClass="success" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard icon={Users} value={stats.total_users || 0} label="Total Users" colorClass="info" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard icon={TrendingUp} value={stats.paid_organizations || 0} label="Paid Plans" colorClass="warning" />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body text-center py-4">
              <DollarSign size={32} style={{ color: 'var(--success)', marginBottom: 8 }} />
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--gray-800)' }}>
                {formatCurrency(stats.total_platform_revenue || 0)}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>Total Platform Revenue</div>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-body text-center py-4">
              <TrendingUp size={32} style={{ color: 'var(--primary)', marginBottom: 8 }} />
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--gray-800)' }}>
                {formatCurrency(stats.monthly_platform_revenue || 0)}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>This Month Revenue</div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-4">
          <Link to="/admin/organizations" className="card text-decoration-none" style={{ cursor: 'pointer' }}>
            <div className="card-body text-center py-4">
              <Building2 size={28} style={{ color: 'var(--primary)', marginBottom: 8 }} />
              <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>Manage Organizations</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>View, activate, suspend</div>
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link to="/admin/users" className="card text-decoration-none" style={{ cursor: 'pointer' }}>
            <div className="card-body text-center py-4">
              <Users size={28} style={{ color: 'var(--success)', marginBottom: 8 }} />
              <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>Manage Users</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>View all platform users</div>
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link to="/admin/super-admins" className="card text-decoration-none" style={{ cursor: 'pointer' }}>
            <div className="card-body text-center py-4">
              <Shield size={28} style={{ color: 'var(--danger)', marginBottom: 8 }} />
              <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>Super Admins</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>Manage platform admins</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
