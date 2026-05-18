import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Building2, Users, Shield, LogOut } from 'lucide-react';
import { useSuperAdmin } from '@/context/SuperAdminContext';

const navItems = [
  { to: '/admin/dashboard',     icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/organizations', icon: Building2,        label: 'Organizations' },
  { to: '/admin/users',         icon: Users,            label: 'Users' },
  { to: '/admin/super-admins',  icon: Shield,           label: 'Super Admins' },
];

const AdminLayout = ({ children }) => {
  const { admin, logout } = useSuperAdmin();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="d-flex min-vh-100">
      {/* Sidebar */}
      <div style={{ width: 240, background: '#1a1a2e', color: '#fff', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1.5rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="d-flex align-items-center gap-2 mb-2">
            <img src="/dwellio.png" alt="Dwellio" style={{ width: 28, height: 28, objectFit: 'contain' }} />
            <span style={{ fontWeight: 700, fontSize: '1rem' }}>Dwellio</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <Shield size={18} style={{ color: '#e74c3c' }} />
            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Super Admin</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>
            {admin?.email}
          </div>
        </div>

        <nav style={{ flex: 1, padding: '1rem 0' }}>
          {navItems.map(item => {
            const active = location.pathname.startsWith(item.to);
            return (
              <Link key={item.to} to={item.to}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '0.65rem 1.25rem',
                  color: active ? '#fff' : 'rgba(255,255,255,0.6)',
                  background: active ? 'rgba(231,76,60,0.25)' : 'transparent',
                  borderLeft: active ? '3px solid #e74c3c' : '3px solid transparent',
                  textDecoration: 'none', fontSize: '0.875rem', fontWeight: active ? 600 : 400,
                  transition: 'all 0.15s',
                }}>
                <item.icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <button onClick={handleLogout}
            style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, background: 'var(--gray-50)', overflowY: 'auto' }}>
        <div style={{ padding: '2rem' }}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
