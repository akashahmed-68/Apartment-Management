import React, { useState, useEffect } from 'react';
import { Save, User, Building2, Bell, Shield, Key, Eye, EyeOff, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/shared/utils/api';
import { toast } from 'react-toastify';
import { useQuery, useQueryClient } from 'react-query';

const SettingsPage = () => {
  const { user, tenant, refreshAuth } = useAuth();
  const queryClient = useQueryClient();

  // Profile state
  const [profile, setProfile] = useState({ name: '', email: '', phone: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  // Organization state
  const [org, setOrg] = useState({ name: '', subdomain: '' });
  const [savingOrg, setSavingOrg] = useState(false);

  // Lease policy state
  const [leasePolicy, setLeasePolicy] = useState({ min_stay_months: 3 });
  const [savingPolicy, setSavingPolicy] = useState(false);

  const { data: policyData } = useQuery(
    ['lease-policy'],
    () => apiClient.get('/settings/lease-policy'),
    { staleTime: 5 * 60 * 1000, retry: false }
  );

  useEffect(() => {
    const val = policyData?.data?.data?.min_stay_months;
    if (val !== undefined) setLeasePolicy({ min_stay_months: val });
  }, [policyData]);

  // Sync form fields when auth data loads
  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || '', email: user.email || '', phone: user.phone || '' });
    }
  }, [user]);

  useEffect(() => {
    if (tenant) {
      setOrg({ name: tenant.name || '', subdomain: tenant.subdomain || '' });
    }
  }, [tenant]);

  // Notifications state
  const [notifs, setNotifs] = useState({ complaints: true, payments: true, overdue: true, maintenance: true });
  const [savingNotifs, setSavingNotifs] = useState(false);

  // Password state
  const [showPwModal, setShowPwModal] = useState(false);
  const [pwData, setPwData] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });
  const [savingPw, setSavingPw] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await apiClient.put('/auth/profile', profile);
      await refreshAuth();
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveOrg = async (e) => {
    e.preventDefault();
    setSavingOrg(true);
    try {
      await apiClient.put('/tenant/settings', org);
      await refreshAuth();
      toast.success('Organization updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to update organization');
    } finally {
      setSavingOrg(false);
    }
  };

  const handleSavePolicy = async (e) => {
    e.preventDefault();
    setSavingPolicy(true);
    try {
      await apiClient.post('/settings/lease-policy', leasePolicy);
      queryClient.invalidateQueries(['lease-policy']);
      toast.success('Lease policy saved');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to save lease policy');
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleSaveNotifs = async (e) => {    e.preventDefault();
    setSavingNotifs(true);
    try {
      await apiClient.put('/auth/notifications', notifs);
      toast.success('Notification preferences saved');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to save preferences');
    } finally {
      setSavingNotifs(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwData.password !== pwData.password_confirmation) {
      toast.error('Passwords do not match');
      return;
    }
    setSavingPw(true);
    try {
      await apiClient.put('/auth/password', pwData);
      toast.success('Password changed successfully');
      setPwData({ current_password: '', password: '', password_confirmation: '' });
      setShowPwModal(false);
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure? This will permanently delete your account and all data. This cannot be undone.')) {
      toast.error('Account deletion requires contacting support for security reasons.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your account and application preferences</p>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          {/* Profile */}
          <div className="card mb-4">
            <div className="card-header d-flex align-items-center gap-2">
              <User size={16} style={{ color: 'var(--primary)' }} />
              <h5 className="card-header-title mb-0">Profile Information</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSaveProfile}>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-control" value={profile.name}
                      onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Email Address</label>
                    <input type="email" className="form-control" value={profile.email}
                      onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} required />
                  </div>
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Phone Number</label>
                  <input type="tel" className="form-control" placeholder="01XXXXXXXXX"
                    value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} />
                </div>
                <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                  {savingProfile ? <><span className="spinner-border spinner-border-sm me-2" />Saving...</> : <><Save size={15} /> Save Changes</>}
                </button>
              </form>
            </div>
          </div>

          {/* Organization */}
          <div className="card mb-4">
            <div className="card-header d-flex align-items-center gap-2">
              <Building2 size={16} style={{ color: 'var(--primary)' }} />
              <h5 className="card-header-title mb-0">Organization Settings</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSaveOrg}>
                <div className="mb-3">
                  <label className="form-label">Organization Name</label>
                  <input type="text" className="form-control" value={org.name}
                    onChange={e => setOrg(o => ({ ...o, name: e.target.value }))} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Subdomain</label>
                  <div className="input-group">
                    <input type="text" className="form-control" value={org.subdomain}
                      onChange={e => setOrg(o => ({ ...o, subdomain: e.target.value }))} />
                    <span className="input-group-text">.apartmentsaas.com</span>
                  </div>
                  <div className="form-text">Your custom URL for tenant access</div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={savingOrg}>
                  {savingOrg ? <><span className="spinner-border spinner-border-sm me-2" />Saving...</> : <><Save size={15} /> Update Organization</>}
                </button>
              </form>
            </div>
          </div>

          {/* Lease Policy */}
          <div className="card mb-4">
            <div className="card-header d-flex align-items-center gap-2">
              <Clock size={16} style={{ color: 'var(--primary)' }} />
              <h5 className="card-header-title mb-0">Lease Policy</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSavePolicy}>
                <div className="mb-3">
                  <label className="form-label">Minimum Stay Period (months)</label>
                  <div className="d-flex align-items-center gap-3">
                    <input
                      type="number"
                      className="form-control"
                      style={{ width: 120 }}
                      min={1}
                      max={24}
                      value={leasePolicy.min_stay_months}
                      onChange={e => setLeasePolicy({ min_stay_months: parseInt(e.target.value) || 1 })}
                    />
                    <span style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                      month{leasePolicy.min_stay_months !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="form-text">
                    Tenants/residents cannot leave before completing this many months. This is enforced when creating or editing a lease.
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={savingPolicy}>
                  {savingPolicy ? <><span className="spinner-border spinner-border-sm me-2" />Saving...</> : <><Save size={15} /> Save Policy</>}
                </button>
              </form>
            </div>
          </div>

          {/* Notifications */}
          <div className="card">            <div className="card-header d-flex align-items-center gap-2">
              <Bell size={16} style={{ color: 'var(--primary)' }} />
              <h5 className="card-header-title mb-0">Notification Preferences</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSaveNotifs}>
                {[
                  { key: 'complaints', label: 'New complaint submitted', sub: 'Get notified when a tenant submits a complaint' },
                  { key: 'payments', label: 'Payment received', sub: 'Get notified when a rent payment is made' },
                  { key: 'overdue', label: 'Overdue payments', sub: 'Get notified when a payment is past due' },
                  { key: 'maintenance', label: 'Maintenance updates', sub: 'Get notified on maintenance request changes' },
                ].map(n => (
                  <div key={n.key} className="d-flex align-items-center justify-content-between py-2"
                    style={{ borderBottom: '1px solid var(--gray-100)' }}>
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--gray-800)' }}>{n.label}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>{n.sub}</div>
                    </div>
                    <div className="form-check form-switch mb-0">
                      <input className="form-check-input" type="checkbox"
                        checked={notifs[n.key]}
                        onChange={e => setNotifs(prev => ({ ...prev, [n.key]: e.target.checked }))}
                        style={{ cursor: 'pointer' }} />
                    </div>
                  </div>
                ))}
                <button type="submit" className="btn btn-primary mt-3" disabled={savingNotifs}>
                  {savingNotifs ? <><span className="spinner-border spinner-border-sm me-2" />Saving...</> : <><Save size={15} /> Save Preferences</>}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          {/* Security */}
          <div className="card mb-4">
            <div className="card-header d-flex align-items-center gap-2">
              <Shield size={16} style={{ color: 'var(--primary)' }} />
              <h5 className="card-header-title mb-0">Security</h5>
            </div>
            <div className="card-body d-grid gap-2">
              <button className="btn btn-outline-primary" onClick={() => setShowPwModal(true)}>
                <Key size={15} /> Change Password
              </button>
              <button className="btn btn-outline-secondary" onClick={() => toast.info('Two-factor authentication coming soon (Pro feature)')}>
                <Shield size={15} /> Two-Factor Auth
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="card" style={{ borderColor: 'var(--danger-bg)' }}>
            <div className="card-header" style={{ background: 'var(--danger-bg)' }}>
              <h5 className="card-header-title mb-0" style={{ color: 'var(--danger)' }}>Danger Zone</h5>
            </div>
            <div className="card-body">
              <p style={{ fontSize: '0.82rem', color: 'var(--gray-600)', marginBottom: '0.75rem' }}>
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
              <button className="btn btn-sm btn-outline-danger w-100" onClick={handleDeleteAccount}>
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPwModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={e => e.target === e.currentTarget && setShowPwModal(false)}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Change Password</h5>
                <button type="button" className="btn-close" onClick={() => setShowPwModal(false)} />
              </div>
              <form onSubmit={handleChangePassword}>
                <div className="modal-body">
                  {[
                    { key: 'current_password', label: 'Current Password', showKey: 'current' },
                    { key: 'password', label: 'New Password', showKey: 'new' },
                    { key: 'password_confirmation', label: 'Confirm New Password', showKey: 'confirm' },
                  ].map(f => (
                    <div key={f.key} className="mb-3">
                      <label className="form-label">{f.label}</label>
                      <div className="position-relative">
                        <input
                          type={showPw[f.showKey] ? 'text' : 'password'}
                          className="form-control"
                          style={{ paddingRight: '2.5rem' }}
                          value={pwData[f.key]}
                          onChange={e => setPwData(p => ({ ...p, [f.key]: e.target.value }))}
                          required
                          disabled={savingPw}
                        />
                        <button type="button"
                          style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--gray-400)', cursor: 'pointer', padding: 0 }}
                          onClick={() => setShowPw(p => ({ ...p, [f.showKey]: !p[f.showKey] }))}>
                          {showPw[f.showKey] ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowPwModal(false)} disabled={savingPw}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={savingPw}>
                    {savingPw ? <><span className="spinner-border spinner-border-sm me-2" />Changing...</> : 'Change Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
