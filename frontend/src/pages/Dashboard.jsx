import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Users, DollarSign, AlertTriangle, TrendingUp, ArrowRight, Clock, Plus } from 'lucide-react';
import { useQuery } from 'react-query';
import { useAuth } from '@/context/AuthContext';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import { formatCurrency, formatDate } from '@/shared/utils/formatters';
import { apiClient } from '@/shared/utils/api';

const useDashboardStats = () => {
  const { data, isLoading } = useQuery(['dashboard'], () => apiClient.get('/dashboard'), { staleTime: 2 * 60 * 1000 });
  // apiClient.get returns axios response: { data: { success, data: {...} } }
  return { stats: data?.data?.data || data?.data || null, isLoading };
};

const StatCard = ({ icon: Icon, value, label, trend, trendDir, colorClass }) => (
  <div className="stat-card">
    <div className={`stat-card-icon ${colorClass}`}>
      <Icon size={22} />
    </div>
    <div className="stat-card-value">{value}</div>
    <div className="stat-card-label">{label}</div>
    {trend && (
      <div className={`stat-card-trend ${trendDir}`}>
        <TrendingUp size={12} />
        {trend}
      </div>
    )}
  </div>
);

const Dashboard = () => {
  const { user, tenant } = useAuth();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const { stats, isLoading } = useDashboardStats();

  const totalApartments   = stats?.total_apartments    ?? 0;
  const occupiedApartments= stats?.occupied_apartments ?? 0;
  const totalTenants      = stats?.total_tenants       ?? 0;
  const monthlyRevenue    = stats?.monthly_revenue     ?? 0;
  const pendingComplaints = stats?.pending_complaints  ?? 0;
  const overduePayments   = stats?.overdue_payments    ?? 0;
  const recentActivity    = stats?.recent_activity     ?? [];

  const occupancyRate = totalApartments > 0 ? Math.round((occupiedApartments / totalApartments) * 100) : 0;

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="page-subtitle">Here's what's happening with {tenant?.name || 'your properties'} today.</p>
        </div>
        <span className={`badge ${tenant?.plan && tenant.plan !== 'free' ? 'bg-success' : 'bg-secondary'}`} style={{ fontSize: '0.75rem', padding: '0.4em 0.8em' }}>
          {tenant?.plan?.toUpperCase() || 'FREE'} PLAN
        </span>
      </div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <StatCard icon={Building2} value={totalApartments} label="Total Flats"
            trend={`${occupancyRate}% occupied`} trendDir="up" colorClass="primary" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard icon={Users} value={totalTenants} label="Active Residents"
            trend={`${totalApartments - occupiedApartments} vacant`} trendDir="neutral" colorClass="success" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard icon={DollarSign} value={formatCurrency(monthlyRevenue)} label="Monthly Collection"
            trend="+12% from last month" trendDir="up" colorClass="info" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard icon={AlertTriangle} value={pendingComplaints} label="Pending Issues"
            trend={`${overduePayments} overdue bills`} trendDir="down" colorClass="warning" />
        </div>
      </div>

      <div className="row g-3">
        {/* Recent Activity */}
        <div className="col-lg-8">
          <div className="card">
            <div className="card-header d-flex align-items-center justify-content-between">
              <h5 className="card-header-title">Recent Activity</h5>
              <Link to="/payments" className="btn btn-sm btn-outline-secondary">
                {isMobile ? 'View all' : 'View all'} <ArrowRight size={13} />
              </Link>
            </div>
            <div className="card-body p-0">
              {recentActivity.length === 0 && !isLoading && (
                <div className="text-center py-4" style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>
                  No recent activity
                </div>
              )}
              {recentActivity.map((item, i) => (
                <div key={`${item.type}-${item.id}`} className={`d-flex align-items-${isMobile ? 'start' : 'center'} justify-content-between px-${isMobile ? '3' : '4'} py-3`}
                  style={{ borderBottom: i < recentActivity.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                  <div className="d-flex align-items-start gap-3">
                    <div className="avatar avatar-sm" style={{ background: 'var(--primary-bg)', color: 'var(--primary)' }}>
                      <Clock size={14} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: isMobile ? '0.85rem' : '0.875rem', fontWeight: 600, color: 'var(--gray-800)' }}>
                        {item.type === 'payment' ? 'Payment Received' : 'New Complaint'}
                      </div>
                      <div style={{ fontSize: isMobile ? '0.75rem' : '0.78rem', color: 'var(--gray-500)' }} className="text-truncate-2">
                        {item.title}
                      </div>
                      {isMobile && (
                        <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', marginTop: 2 }}>
                          {formatDate(item.created_at)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-end" style={{ flexShrink: 0 }}>
                    <span className={`badge ${item.type === 'payment' ? 'badge-status-completed' : 'badge-priority-high'}`} style={{ fontSize: isMobile ? '0.65rem' : '0.7rem' }}>
                      {item.type === 'payment' ? `+৳${item.meta}` : 'Complaint'}
                    </span>
                    {!isMobile && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', marginTop: 3 }}>
                        {formatDate(item.created_at)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="col-lg-4">
          {/* Quick Actions */}
          <div className="card mb-3">
            <div className="card-header">
              <h5 className="card-header-title">Quick Actions</h5>
            </div>
            <div className="card-body">
              {isMobile ? (
                // Mobile: 2x2 grid layout
                <div className="row g-2">
                  <div className="col-6">
                    <Link to="/payments" className="btn btn-primary w-100 d-flex flex-column align-items-center py-3">
                      <DollarSign size={20} className="mb-1" />
                      <span style={{ fontSize: '0.8rem' }}>Generate Bills</span>
                    </Link>
                  </div>
                  <div className="col-6">
                    <Link to="/tenants" className="btn btn-outline-primary w-100 d-flex flex-column align-items-center py-3">
                      <Users size={20} className="mb-1" />
                      <span style={{ fontSize: '0.8rem' }}>Add Resident</span>
                    </Link>
                  </div>
                  <div className="col-6">
                    <Link to="/apartments" className="btn btn-outline-secondary w-100 d-flex flex-column align-items-center py-3">
                      <Building2 size={20} className="mb-1" />
                      <span style={{ fontSize: '0.8rem' }}>Manage Flats</span>
                    </Link>
                  </div>
                  <div className="col-6">
                    <Link to="/reports" className="btn btn-outline-success w-100 d-flex flex-column align-items-center py-3">
                      <TrendingUp size={20} className="mb-1" />
                      <span style={{ fontSize: '0.8rem' }}>Reports</span>
                    </Link>
                  </div>
                </div>
              ) : (
                // Desktop: vertical stack
                <div className="d-grid gap-2">
                  <Link to="/payments" className="btn btn-primary">
                    <DollarSign size={15} /> Generate Bills
                  </Link>
                  <Link to="/tenants" className="btn btn-outline-primary">
                    <Users size={15} /> Register Resident
                  </Link>
                  <Link to="/apartments" className="btn btn-outline-secondary">
                    <Building2 size={15} /> Manage Flats
                  </Link>
                  <Link to="/reports" className="btn btn-outline-success">
                    <TrendingUp size={15} /> View Reports
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Plan Usage */}
          <div className="card">
            <div className="card-header">
              <h5 className="card-header-title">Plan Usage</h5>
            </div>
            <div className="card-body">
              {tenant?.plan === 'free' ? (
                <>
                  <div className="d-flex justify-content-between mb-1" style={{ fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--gray-600)' }}>Apartments</span>
                    <span style={{ fontWeight: 600 }}>{totalApartments} / 5</span>
                  </div>
                  <div className="progress mb-3" style={{ height: '6px' }}>
                    <div className="progress-bar bg-danger" style={{ width: `${Math.min((totalApartments / 5) * 100, 100)}%` }} />
                  </div>
                  <div className="alert alert-warning" style={{ fontSize: isMobile ? '0.75rem' : '0.78rem', padding: isMobile ? '0.75rem' : '1rem' }}>
                    You've reached the free plan limit.{' '}
                    <Link to="/subscription" style={{ color: 'inherit', fontWeight: 600 }}>
                      Upgrade to Pro →
                    </Link>
                  </div>
                </>
              ) : (
                <div className="text-center py-2">
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⭐</div>
                  <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>Pro Plan Active</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>Unlimited flats & all features</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile FAB (Floating Action Button) */}
      {isMobile && (
        <Link 
          to="/apartments" 
          className="btn btn-primary position-fixed"
          style={{
            bottom: '20px',
            right: '20px',
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          aria-label="Add new apartment"
        >
          <Plus size={24} />
        </Link>
      )}
    </div>
  );
};

export default Dashboard;
