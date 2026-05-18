import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { NavDropdown } from 'react-bootstrap';
import { Menu, Bell, Search, User, Settings, CreditCard, LogOut, MoreVertical } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const Header = ({ showSidebar, onMenuClick, sidebarOpen }) => {
  const { user, tenant, logout, hasPermission } = useAuth();
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const toggleMobileSearch = () => {
    setShowMobileSearch(!showMobileSearch);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/apartments?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowMobileSearch(false);
    }
  };

  return (
    <header className="app-header">
      {/* Mobile menu toggle */}
      {showSidebar && (
        <button 
          className="header-icon-btn d-lg-none me-2" 
          onClick={onMenuClick}
          aria-label={sidebarOpen ? "Close menu" : "Open menu"}
          aria-expanded={sidebarOpen}
        >
          <Menu size={20} />
        </button>
      )}

      {/* Desktop Search */}
      {showSidebar && !showMobileSearch && (
        <form className="header-search position-relative d-none d-md-block" onSubmit={handleSearchSubmit}>
          <Search size={15} className="header-search-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search apartments, tenants..."
            aria-label="Search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </form>
      )}

      {/* Mobile Search */}
      {showMobileSearch && (
        <form className="header-search position-relative flex-grow-1 me-2" onSubmit={handleSearchSubmit}>
          <Search size={15} className="header-search-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search..."
            aria-label="Search"
            autoFocus
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </form>
      )}

      {/* Actions */}
      <div className="header-actions">
        {/* Mobile search toggle */}
        {showSidebar && (
          <button 
            className="header-icon-btn d-md-none" 
            onClick={toggleMobileSearch}
            aria-label="Toggle search"
          >
            <Search size={18} />
          </button>
        )}

        {/* Notification */}
        {!showMobileSearch && (
          <button 
            className="header-icon-btn" 
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={18} />
            <span className="header-notif-dot" aria-hidden="true" />
          </button>
        )}

        {/* Plan badge */}
        {tenant && !showMobileSearch && (
          <span
            className={`badge ${tenant.plan === 'pro' ? 'bg-success' : 'bg-secondary'} d-none d-sm-inline`}
            style={{ fontSize: '0.7rem', padding: '0.35em 0.65em' }}
            aria-label={`Current plan: ${tenant.plan}`}
          >
            {tenant.plan?.toUpperCase()}
          </span>
        )}

        {/* User dropdown */}
        {!showMobileSearch && (
          <NavDropdown
            align="end"
            title={
              <div className="header-user-btn">
                <div className="header-avatar">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <span className="header-user-name d-none d-md-inline">
                  {user?.name?.split(' ')[0] || 'User'}
                </span>
                <MoreVertical size={14} className="d-md-none ms-1" style={{ opacity: 0.7 }} />
              </div>
            }
            id="header-user-dropdown"
            className="p-0"
          >
            <div style={{ 
              padding: '0.75rem 1rem 0.5rem', 
              borderBottom: '1px solid #f3f4f6',
              minWidth: '200px'
            }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#111827' }}>
                {user?.name}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                {user?.email}
              </div>
              {tenant && (
                <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: 4 }}>
                  {tenant.name}
                </div>
              )}
              {tenant && (
                <span
                  className={`badge ${tenant.plan === 'pro' ? 'bg-success' : 'bg-secondary'} mt-2`}
                  style={{ fontSize: '0.65rem' }}
                >
                  {tenant.plan?.toUpperCase()} PLAN
                </span>
              )}
            </div>

            <NavDropdown.Item as={Link} to="/settings">
              <User size={16} /> Profile
            </NavDropdown.Item>
            <NavDropdown.Item as={Link} to="/settings">
              <Settings size={16} /> Settings
            </NavDropdown.Item>
            {hasPermission('billing-access') && (
              <NavDropdown.Item as={Link} to="/subscription">
                <CreditCard size={16} /> Subscription
              </NavDropdown.Item>
            )}
            <NavDropdown.Divider />
            <NavDropdown.Item onClick={handleLogout} className="text-danger">
              <LogOut size={16} /> Sign Out
            </NavDropdown.Item>
          </NavDropdown>
        )}

        {/* Cancel search on mobile */}
        {showMobileSearch && (
          <button 
            className="btn btn-sm btn-outline-secondary d-md-none"
            onClick={toggleMobileSearch}
            style={{ whiteSpace: 'nowrap' }}
          >
            Cancel
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
