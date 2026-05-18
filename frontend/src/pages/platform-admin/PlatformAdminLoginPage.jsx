import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlatformAdmin } from '@/context/PlatformAdminContext';
import { Shield } from 'lucide-react';

const PlatformAdminLoginPage = () => {
  const { login, error, isLoading } = usePlatformAdmin();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      navigate('/platform-admin/dashboard');
    } catch {}
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{ background: 'var(--gray-50)' }}>
      <div className="card" style={{ width: '100%', maxWidth: 420, padding: '2rem' }}>
        <div className="text-center mb-4">
          <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
            style={{ width: 56, height: 56, background: '#3b82f6', color: '#fff' }}>
            <Shield size={26} />
          </div>
          <h4 style={{ fontWeight: 700 }}>Platform Admin</h4>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>Support staff portal</p>
        </div>
        {error && <div className="alert alert-danger" style={{ fontSize: '0.875rem' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" required
              value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
          </div>
          <div className="mb-4">
            <label className="form-label">Password</label>
            <input type="password" className="form-control" required
              value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
          </div>
          <button type="submit" className="btn btn-primary w-100" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PlatformAdminLoginPage;
