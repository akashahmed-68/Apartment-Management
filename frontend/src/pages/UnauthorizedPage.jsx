import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const UnauthorizedPage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{ background: 'var(--gray-50)' }}>
      <div className="text-center" style={{ maxWidth: 420, padding: '2rem' }}>
        <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4"
          style={{ width: 80, height: 80, background: '#fee2e2', color: '#ef4444' }}>
          <ShieldOff size={36} />
        </div>
        <h2 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>Access Denied</h2>
        <p style={{ color: 'var(--gray-500)', marginBottom: '2rem', fontSize: '0.95rem' }}>
          You don't have permission to access this page.
        </p>
        <div className="d-flex gap-3 justify-content-center">
          <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
            Go Back
          </button>
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="btn btn-primary">
            {isAuthenticated ? 'Go to Dashboard' : 'Login'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
