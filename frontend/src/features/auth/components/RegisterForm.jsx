import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Building2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { registerSchema } from '@/shared/utils/validation';

const RegisterForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { register: registerUser, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(registerSchema),
  });

  const onSubmit = async (data) => {
    try {
      clearError();
      await registerUser(data);
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      console.error('Registration error:', err?.response?.data || err?.message);
    }
  };

  const busy = isSubmitting || isLoading;

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-logo">
          <Building2 size={24} color="#fff" />
        </div>
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtitle">Start managing your properties today</p>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-4">
            <span>{error}</span>
            <button type="button" className="btn-close ms-auto" style={{ fontSize: '0.7rem' }} onClick={clearError} />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                placeholder="Md. Rahim Uddin"
                {...register('name')}
                disabled={busy}
              />
              {errors.name && <div className="invalid-feedback">{errors.name.message}</div>}
            </div>
            <div className="col-md-6">
              <label className="form-label">Organization Name</label>
              <input
                type="text"
                className={`form-control ${errors.tenant_name ? 'is-invalid' : ''}`}
                placeholder="Your company name"
                {...register('tenant_name')}
                disabled={busy}
              />
              {errors.tenant_name && <div className="invalid-feedback">{errors.tenant_name.message}</div>}
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              placeholder="you@example.com"
              {...register('email')}
              disabled={busy}
            />
            {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label className="form-label">Password</label>
              <div className="position-relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="Min. 8 characters"
                  style={{ paddingRight: '2.5rem' }}
                  {...register('password')}
                  disabled={busy}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--gray-400)', cursor: 'pointer', padding: 0 }}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
              </div>
            </div>
            <div className="col-md-6">
              <label className="form-label">Confirm Password</label>
              <div className="position-relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  className={`form-control ${errors.password_confirmation ? 'is-invalid' : ''}`}
                  placeholder="Repeat password"
                  style={{ paddingRight: '2.5rem' }}
                  {...register('password_confirmation')}
                  disabled={busy}
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                  style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--gray-400)', cursor: 'pointer', padding: 0 }}>
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                {errors.password_confirmation && <div className="invalid-feedback">{errors.password_confirmation.message}</div>}
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100 py-2" disabled={busy}>
            {busy ? (
              <><span className="spinner-border spinner-border-sm me-2" />Creating account...</>
            ) : 'Create Account'}
          </button>
        </form>

        <p className="text-center mt-4 mb-0" style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterForm;
