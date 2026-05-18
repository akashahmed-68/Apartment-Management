import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { authService } from '../services/authAPI';

const ForgotPasswordForm = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) { setError('Email is required'); return; }
    setError('');
    setIsLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to send reset email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <Building2 size={24} color="#fff" />
        </div>

        {sent ? (
          <div className="text-center">
            <div style={{ color: 'var(--success)', marginBottom: '1rem' }}>
              <CheckCircle size={48} />
            </div>
            <h1 className="auth-title">Check your email</h1>
            <p className="auth-subtitle">
              We've sent a password reset link to <strong>{email}</strong>
            </p>
            <p style={{ fontSize: '0.82rem', color: 'var(--gray-500)', marginBottom: '1.5rem' }}>
              Didn't receive it? Check your spam folder or try again.
            </p>
            <button className="btn btn-outline-secondary w-100 mb-3" onClick={() => setSent(false)}>
              Try again
            </button>
            <Link to="/login" className="btn btn-primary w-100">
              Back to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h1 className="auth-title">Forgot password?</h1>
            <p className="auth-subtitle">Enter your email and we'll send you a reset link</p>

            {error && (
              <div className="alert alert-danger mb-4" role="alert">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="form-label">Email Address</label>
                <div className="position-relative">
                  <Mail size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', pointerEvents: 'none' }} />
                  <input
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    style={{ paddingLeft: '2.25rem' }}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary w-100 py-2 mb-3" disabled={isLoading}>
                {isLoading ? (
                  <><span className="spinner-border spinner-border-sm me-2" />Sending...</>
                ) : 'Send Reset Link'}
              </button>
            </form>

            <Link to="/login" className="d-flex align-items-center justify-content-center gap-2"
              style={{ fontSize: '0.875rem', color: 'var(--gray-500)', textDecoration: 'none' }}>
              <ArrowLeft size={15} /> Back to Sign In
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordForm;
