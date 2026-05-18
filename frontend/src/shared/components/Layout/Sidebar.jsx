import React, { forwardRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Users, CreditCard,
  MessageSquare, BarChart3, Settings, HelpCircle,
  Star, X, ChevronRight, FileText, TrendingDown, UserCheck, Briefcase, Bell,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStaffType } from '@/shared/hooks/useStaffType';
import { useQuery } from 'react-query';
import { apiClient } from '@/shared/utils/api';

const useOpenComplaintsCount = () => {
  const { data } = useQuery(
    ['complaints-count'],
    () => apiClient.get('/complaints', { status: 'open', per_page: 1 }),
    { staleTime: 60 * 1000, retry: false }
  );
  return data?.data?.pagination?.total || 0;
};

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/apartments', label: 'Apartments', icon: Building2, permission: 'view-apartments' },
  { path: '/tenants', label: 'Tenants', icon: Users, permission: 'manage-tenants' },
  { path: '/payments', label: 'Payments', icon: CreditCard, permission: 'view-payments' },
  { path: '/invoices',  label: 'Invoices',  icon: FileText,     permission: 'view-payments' },
  { path: '/expenses',  label: 'Expenses',  icon: TrendingDown, permission: 'manage-rent' },
  { path: '/visitors',  label: 'Visitors',  icon: UserCheck,    permission: 'manage-tenants' },
  { path: '/staff',       label: 'Staff',        icon: Briefcase,    permission: 'manage-tenants' },
  { path: '/noticeboard', label: 'Notice Board', icon: Bell },
  { path: '/complaints',  label: 'Complaints',   icon: MessageSquare },
  { path: '/reports', label: 'Reports', icon: BarChart3, permission: 'view-reports' },
];

const bottomItems = [
  { path: '/subscription', label: 'Upgrade Plan', icon: Star },
  { path: '/settings', label: 'Settings', icon: Settings },
  { path: '/help', label: 'Help & Support', icon: HelpCircle },
];

const Sidebar = forwardRef(({ isOpen, onClose }, ref) => {
  const location = useLocation();
  const { user, tenant, hasPermission } = useAuth();
  const { isStaff, navItems: staffNavItems } = useStaffType();
  const openComplaintsCount = useOpenComplaintsCount();

  // When staff, use their type-specific nav; otherwise use the full navItems list
  const activeNavItems = isStaff && staffNavItems !== null ? staffNavItems : navItems;

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  const handleItemClick = (e) => {
    // Close sidebar on mobile after navigation
    if (window.innerWidth < 992) {
      onClose();
    }
  };

  const renderItem = (item) => {
    // For staff users, skip permission check (their nav is already filtered by staff type)
    if (!isStaff && item.permission && !hasPermission(item.permission)) return null;
    const Icon = item.icon;
    const active = isActive(item.path);

    return (
      <Link
        key={item.path}
        to={item.path}
        className={`sidebar-nav-item ${active ? 'active' : ''}`}
        onClick={handleItemClick}
        role="menuitem"
        aria-current={active ? 'page' : undefined}
      >
        {Icon && <Icon size={18} className="nav-icon" />}
        <span>{item.label}</span>
        {item.path === '/complaints' && openComplaintsCount > 0 && (
          <span className="sidebar-nav-badge" aria-label={`${openComplaintsCount} open complaints`}>
            {openComplaintsCount > 99 ? '99+' : openComplaintsCount}
          </span>
        )}
        <ChevronRight size={14} className="d-lg-none ms-auto" style={{ opacity: 0.5 }} />
      </Link>
    );
  };

  return (
    <aside 
      ref={ref}
      className={`app-sidebar ${isOpen ? 'open' : ''}`}
      role="navigation"
      aria-label="Main navigation"
      aria-hidden={typeof window !== 'undefined' && window.innerWidth < 992 ? !isOpen : undefined}
    >
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <img src="/dwellio.png" alt="Dwellio" style={{ width: 28, height: 28, objectFit: 'contain' }} />
        </div>
        <div>
          <div className="sidebar-brand-text">Dwellio</div>
          <div className="sidebar-brand-sub">Management Platform</div>
        </div>
        <button
          className="d-lg-none ms-auto btn btn-sm"
          style={{ 
            color: 'rgba(255,255,255,0.5)', 
            background: 'none', 
            border: 'none',
            minWidth: '44px',
            minHeight: '44px'
          }}
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav" role="menu">
        <div className="sidebar-section-label" role="presentation">Main Menu</div>
        {activeNavItems.map(renderItem)}

        {!isStaff && (
          <>
            <div className="sidebar-section-label" role="presentation">Account</div>
            {bottomItems.map(renderItem)}
          </>
        )}
      </nav>

      {/* User Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user" role="button" tabIndex="0">
          <div className="sidebar-user-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="sidebar-user-name text-truncate">{user?.name || 'User'}</div>
            <div className="sidebar-user-role">
              {tenant?.plan === 'pro' ? '⭐ Pro Plan' : 'Free Plan'}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
});

Sidebar.displayName = 'Sidebar';

export default Sidebar;
