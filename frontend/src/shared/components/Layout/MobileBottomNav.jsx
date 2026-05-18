import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Building2, Users, CreditCard, MessageSquare } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useQuery } from 'react-query';
import { apiClient } from '@/shared/utils/api';

const navItems = [
  { path: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { path: '/apartments', label: 'Apartments', icon: Building2, permission: 'view-apartments' },
  { path: '/tenants', label: 'Tenants', icon: Users, permission: 'manage-tenants' },
  { path: '/payments', label: 'Payments', icon: CreditCard, permission: 'view-payments' },
  { path: '/complaints', label: 'Issues', icon: MessageSquare },
];

const MobileBottomNav = () => {
  const location = useLocation();
  const { hasPermission } = useAuth();

  const { data } = useQuery(
    ['complaints-count'],
    () => apiClient.get('/complaints', { status: 'open', per_page: 1 }),
    { staleTime: 60 * 1000, retry: false }
  );
  const openCount = data?.data?.pagination?.total || 0;

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const visibleItems = navItems.filter(item =>
    !item.permission || hasPermission(item.permission)
  ).slice(0, 5);

  return (
    <nav
      className="mobile-bottom-nav d-lg-none"
      role="navigation"
      aria-label="Mobile navigation"
    >
      {visibleItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.path);
        const badge = item.path === '/complaints' ? openCount : 0;

        return (
          <Link
            key={item.path}
            to={item.path}
            className={`mobile-bottom-nav-item ${active ? 'active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <div className="mobile-bottom-nav-icon">
              <Icon size={20} />
              {badge > 0 && (
                <span className="mobile-bottom-nav-badge" aria-label={`${badge} open complaints`}>
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </div>
            <span className="mobile-bottom-nav-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default MobileBottomNav;