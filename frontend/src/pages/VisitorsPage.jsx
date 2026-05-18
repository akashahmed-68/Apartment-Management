import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import {
  UserCheck, UserX, LogIn, LogOut, Plus, Search,
  Clock, CheckCircle, XCircle, Users, Trash2, Eye, Shield,
  Calendar, Timer, MapPin, Phone, FileText, AlertTriangle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  useVisitors, useVisitorStats, useCreateVisitor,
  useCheckIn, useCheckOut, useApproveVisitor, useDenyVisitor, useDeleteVisitor,
} from '@/features/visitors/hooks/useVisitors';
import { useApartments } from '@/features/apartments/hooks/useApartments';
import { formatDate, formatDateTime, formatDuration } from '@/shared/utils/formatters';
import LoadingSpinner from '@/shared/components/DataDisplay/LoadingSpinner';

const statusMeta = {
  pending:     { label: 'Pending',     bg: '#fef9c3', color: '#a16207', dot: '#eab308' },
  approved:    { label: 'Approved',    bg: '#e0f2fe', color: '#0369a1', dot: '#0ea5e9' },
  checked_in:  { label: 'Inside',      bg: '#dcfce7', color: '#16a34a', dot: '#22c55e' },
  checked_out: { label: 'Checked Out', bg: '#f3f4f6', color: '#4b5563', dot: '#9ca3af' },
  denied:      { label: 'Denied',      bg: '#fee2e2', color: '#dc2626', dot: '#ef4444' },
};

const StatusBadge = ({ status }) => {
  const m = statusMeta[status] || statusMeta.pending;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 700, background: m.bg, color: m.color, whiteSpace: 'nowrap' }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: m.dot, flexShrink: 0 }} />
      {m.label}
    </span>
  );
};

const thSt = { padding: '10px 14px', fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textAlign: 'left', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.05em', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' };
const tdSt = { padding: '11px 14px', verticalAlign: 'middle' };

// ── DateTime cell ─────────────────────────────────────────────────────────────
const DateTimeCell = ({ ts, live = false }) => {
  if (!ts) return <span style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>—</span>;
  const [date, time] = formatDateTime(ts).split(' · ');
  return (
    <div>
      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#1e293b' }}>{date}</div>
      <div style={{ fontSize: '0.75rem', color: live ? '#16a34a' : '#64748b', fontWeight: live ? 700 : 400, display: 'flex', alignItems: 'center', gap: 3 }}>
        {live && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'pulse 1.5s infinite' }} />}
        {time}
      </div>
    </div>
  );
};

// ── Add Visitor Modal ─────────────────────────────────────────────────────────
const AddVisitorModal = ({ show, onHide }) => {
  const { apartments } = useApartments({ per_page: 100 });
  const createMutation = useCreateVisitor();
  const blank = { name: '', phone: '', purpose: '', apartment_id: '', pre_approve: false, notes: '' };
  const [form, setForm] = useState(blank);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createMutation.mutateAsync({ ...form, apartment_id: form.apartment_id || null });
    setForm(blank);
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton style={{ borderBottom: '1px solid #f1f5f9', padding: '1.25rem 1.5rem' }}>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', borderRadius: 8, padding: '5px 7px', display: 'flex' }}>
            <Plus size={14} color="#fff" />
          </span>
          New Visitor Entry
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ padding: '1.5rem' }}>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Visitor Name *</label>
            <input className="form-control" required placeholder="Full name"
              value={form.name} onChange={e => set('name', e.target.value)} />
          </div>
          <div className="row g-3 mb-3">
            <div className="col-6">
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Phone Number</label>
              <input className="form-control" placeholder="01XXXXXXXXX"
                value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
            <div className="col-6">
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Apartment</label>
              <select className="form-select" value={form.apartment_id} onChange={e => set('apartment_id', e.target.value)}>
                <option value="">Select apartment</option>
                {apartments.map(a => (
                  <option key={a.id} value={a.id}>Apt {a.number} — {a.building_name || ''}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Purpose of Visit</label>
            <input className="form-control" placeholder="e.g. Delivery, Guest, Meeting"
              value={form.purpose} onChange={e => set('purpose', e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Notes (optional)</label>
            <textarea className="form-control" rows={2}
              value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
          <div className="mb-4 form-check">
            <input type="checkbox" className="form-check-input" id="preApprove"
              checked={form.pre_approve} onChange={e => set('pre_approve', e.target.checked)} />
            <label className="form-check-label" htmlFor="preApprove" style={{ fontSize: '0.875rem' }}>
              Pre-approve (generates a pass code)
            </label>
          </div>
          <div className="d-flex gap-2 justify-content-end">
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onHide}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={createMutation.isLoading}>
              {createMutation.isLoading ? 'Creating...' : 'Create Entry'}
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

// ── Security Detail Modal ─────────────────────────────────────────────────────
const DetailModal = ({ visitor, onHide, canManage }) => {
  const checkInMutation  = useCheckIn();
  const checkOutMutation = useCheckOut();
  const approveMutation  = useApproveVisitor();
  const denyMutation     = useDenyVisitor();

  if (!visitor) return null;

  const isInside   = visitor.status === 'checked_in';
  const duration   = (visitor.check_in_at)
    ? formatDuration(visitor.check_in_at, visitor.check_out_at || undefined)
    : null;

  const timeline = [
    { label: 'Entry Registered', time: visitor.created_at,   icon: FileText,   color: '#6366f1', done: true },
    { label: 'Approved',         time: visitor.updated_at,   icon: CheckCircle, color: '#0ea5e9', done: ['approved','checked_in','checked_out'].includes(visitor.status) },
    { label: 'Checked In',       time: visitor.check_in_at,  icon: LogIn,       color: '#22c55e', done: !!visitor.check_in_at },
    { label: 'Checked Out',      time: visitor.check_out_at, icon: LogOut,      color: '#64748b', done: !!visitor.check_out_at },
  ];

  return (
    <Modal show={!!visitor} onHide={onHide} centered size="md">
      <Modal.Header closeButton style={{ borderBottom: '1px solid #f1f5f9', padding: '1.25rem 1.5rem' }}>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', borderRadius: 8, padding: '5px 7px', display: 'flex' }}>
            <Shield size={14} color="#fff" />
          </span>
          Security Log
          <StatusBadge status={visitor.status} />
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ padding: '1.5rem' }}>

        {/* Pass Code */}
        {visitor.pass_code && (
          <div style={{ textAlign: 'center', marginBottom: '1.25rem', padding: '1rem', background: '#f0f9ff', borderRadius: 12, border: '2px dashed #0ea5e9' }}>
            <div style={{ fontSize: '0.72rem', color: '#64748b', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Digital Pass Code</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '0.35em', color: '#0369a1', fontFamily: 'monospace' }}>
              {visitor.pass_code}
            </div>
          </div>
        )}

        {/* Visitor Info */}
        <div style={{ background: '#f8fafc', borderRadius: 12, padding: '1rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { icon: Users,   label: 'Name',        value: visitor.name },
              { icon: Phone,   label: 'Phone',       value: visitor.phone || '—' },
              { icon: FileText,label: 'Purpose',     value: visitor.purpose || '—' },
              { icon: MapPin,  label: 'Apartment',   value: visitor.apartment_number ? `Apt ${visitor.apartment_number}` : '—' },
              { icon: Users,   label: 'Resident',    value: visitor.resident_name || '—' },
              { icon: UserCheck,label:'Approved by', value: visitor.approved_by_name || '—' },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <row.icon size={13} />{row.label}
                </span>
                <span style={{ fontWeight: 600, color: '#1e293b' }}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Security Timeline */}
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
            Security Timeline
          </div>
          <div style={{ position: 'relative', paddingLeft: 24 }}>
            {/* vertical line */}
            <div style={{ position: 'absolute', left: 7, top: 8, bottom: 8, width: 2, background: '#e2e8f0' }} />
            {timeline.map((step, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: i < timeline.length - 1 ? 16 : 0, position: 'relative' }}>
                <div style={{ width: 16, height: 16, borderRadius: '50%', background: step.done ? step.color : '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, zIndex: 1, marginTop: 2 }}>
                  <step.icon size={9} color={step.done ? '#fff' : '#94a3b8'} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: step.done ? 600 : 400, color: step.done ? '#1e293b' : '#94a3b8' }}>
                    {step.label}
                  </div>
                  {step.done && step.time && (
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 1 }}>
                      {formatDateTime(step.time)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Duration */}
        {duration && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, background: isInside ? '#dcfce7' : '#f1f5f9', marginBottom: '1.25rem' }}>
            <Timer size={15} color={isInside ? '#16a34a' : '#64748b'} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: isInside ? '#16a34a' : '#374151' }}>
              {isInside ? `Inside for ${duration}` : `Total visit: ${duration}`}
            </span>
            {isInside && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e', marginLeft: 'auto' }} />}
          </div>
        )}

        {visitor.notes && (
          <div style={{ padding: '10px 14px', borderRadius: 10, background: '#fffbeb', border: '1px solid #fde68a', fontSize: '0.82rem', color: '#92400e', marginBottom: '1.25rem', display: 'flex', gap: 8 }}>
            <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
            {visitor.notes}
          </div>
        )}

        {/* Actions */}
        {canManage && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {visitor.status === 'pending' && (
              <>
                <button className="btn btn-success btn-sm flex-grow-1"
                  onClick={() => { approveMutation.mutate(visitor.id); onHide(); }}
                  disabled={approveMutation.isLoading}>
                  <CheckCircle size={13} style={{ marginRight: 4 }} />Approve
                </button>
                <button className="btn btn-danger btn-sm flex-grow-1"
                  onClick={() => { denyMutation.mutate(visitor.id); onHide(); }}
                  disabled={denyMutation.isLoading}>
                  <XCircle size={13} style={{ marginRight: 4 }} />Deny
                </button>
              </>
            )}
            {(visitor.status === 'approved' || visitor.status === 'pending') && (
              <button className="btn btn-primary btn-sm flex-grow-1"
                onClick={() => { checkInMutation.mutate(visitor.id); onHide(); }}
                disabled={checkInMutation.isLoading}>
                <LogIn size={13} style={{ marginRight: 4 }} />Check In
              </button>
            )}
            {visitor.status === 'checked_in' && (
              <button className="btn btn-outline-secondary btn-sm flex-grow-1"
                onClick={() => { checkOutMutation.mutate(visitor.id); onHide(); }}
                disabled={checkOutMutation.isLoading}>
                <LogOut size={13} style={{ marginRight: 4 }} />Check Out
              </button>
            )}
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const VisitorsPage = () => {
  const { hasPermission } = useAuth();
  const today = new Date().toISOString().split('T')[0];

  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter,   setDateFilter]   = useState(today);
  const [search,       setSearch]       = useState('');
  const [showAdd,      setShowAdd]      = useState(false);
  const [viewVisitor,  setViewVisitor]  = useState(null);

  const { visitors, pagination, isLoading } = useVisitors({
    status: statusFilter || undefined,
    date:   dateFilter   || undefined,
    search: search       || undefined,
  });
  const { stats }        = useVisitorStats();
  const checkInMutation  = useCheckIn();
  const checkOutMutation = useCheckOut();
  const deleteMutation   = useDeleteVisitor();

  const canManage = hasPermission('manage-tenants') || hasPermission('manage-apartments');

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={22} color="#6366f1" /> Visitor Management
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem', margin: '2px 0 0' }}>Digital security log for gate visitors and deliveries</p>
        </div>
        <button
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 8px rgba(99,102,241,0.35)' }}
          onClick={() => setShowAdd(true)}>
          <Plus size={15} /> New Entry
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.875rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Currently Inside', value: stats?.currently_inside ?? 0, icon: Users,     grad: 'linear-gradient(135deg,#22c55e,#16a34a)', pulse: true },
          { label: 'Total Today',      value: stats?.total_today      ?? 0, icon: UserCheck, grad: 'linear-gradient(135deg,#6366f1,#8b5cf6)' },
          { label: 'Pending Approval', value: stats?.pending_approval ?? 0, icon: Clock,     grad: 'linear-gradient(135deg,#f59e0b,#d97706)' },
          { label: 'Denied Today',     value: stats?.denied_today     ?? 0, icon: UserX,     grad: 'linear-gradient(135deg,#ef4444,#dc2626)' },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', borderRadius: 14, padding: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: s.grad, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <s.icon size={17} color="#fff" />
              </div>
              {s.pulse && s.value > 0 && (
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 0 3px rgba(34,197,94,0.25)' }} />
              )}
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ background: '#fff', borderRadius: 14, padding: '0.75rem 1rem', marginBottom: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Date filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '5px 10px' }}>
          <Calendar size={13} color="#6366f1" />
          <input type="date"
            style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.83rem', color: '#1e293b', fontWeight: 500 }}
            value={dateFilter}
            onChange={e => setDateFilter(e.target.value)} />
          {dateFilter !== today && (
            <button onClick={() => setDateFilter(today)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0, fontSize: '0.75rem', fontWeight: 600 }}>
              Today
            </button>
          )}
        </div>

        {/* Status filter */}
        <select
          style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: '5px 10px', fontSize: '0.83rem', color: '#1e293b', background: '#f8fafc', outline: 'none' }}
          value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="checked_in">Inside</option>
          <option value="checked_out">Checked Out</option>
          <option value="denied">Denied</option>
        </select>

        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: 180, maxWidth: 280 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
          <input
            style={{ width: '100%', paddingLeft: 30, height: 34, border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.83rem', outline: 'none', background: '#f8fafc', color: '#1e293b' }}
            placeholder="Name, phone or pass code..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
        {isLoading ? (
          <div style={{ padding: '3rem' }}><LoadingSpinner /></div>
        ) : visitors.length === 0 ? (
          <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <Users size={28} color="#94a3b8" />
            </div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1e293b', marginBottom: 6 }}>No visitor entries found</div>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Click "New Entry" to log a visitor.</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Visitor', 'Apartment', 'Purpose', 'Pass Code', 'Check-In', 'Check-Out', 'Duration', 'Status', ...(canManage ? ['Actions'] : [])].map(h => (
                    <th key={h} style={{ ...thSt, textAlign: h === 'Actions' ? 'center' : 'left' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visitors.map((v, idx) => {
                  const isInside = v.status === 'checked_in';
                  return (
                    <tr key={v.id}
                      style={{ borderBottom: idx < visitors.length - 1 ? '1px solid #f1f5f9' : 'none', transition: 'background 0.1s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fafbff'}
                      onMouseLeave={e => e.currentTarget.style.background = ''}>

                      {/* Visitor */}
                      <td style={tdSt}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f172a' }}>{v.name}</div>
                        {v.phone && <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 2 }}>{v.phone}</div>}
                      </td>

                      {/* Apartment */}
                      <td style={tdSt}>
                        {v.apartment_number
                          ? <span style={{ background: '#ede9fe', color: '#6366f1', padding: '3px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700 }}>Apt {v.apartment_number}</span>
                          : <span style={{ color: '#cbd5e1' }}>—</span>}
                      </td>

                      {/* Purpose */}
                      <td style={{ ...tdSt, fontSize: '0.8rem', color: '#64748b', maxWidth: 120 }}>
                        {v.purpose || <span style={{ color: '#cbd5e1' }}>—</span>}
                      </td>

                      {/* Pass Code */}
                      <td style={tdSt}>
                        {v.pass_code
                          ? <code style={{ background: '#f0f9ff', color: '#0369a1', padding: '3px 8px', borderRadius: 6, fontWeight: 700, fontSize: '0.82rem', letterSpacing: '0.05em' }}>{v.pass_code}</code>
                          : <span style={{ color: '#cbd5e1' }}>—</span>}
                      </td>

                      {/* Check-In with date+time */}
                      <td style={tdSt}><DateTimeCell ts={v.check_in_at} live={isInside} /></td>

                      {/* Check-Out with date+time */}
                      <td style={tdSt}><DateTimeCell ts={v.check_out_at} /></td>

                      {/* Duration */}
                      <td style={tdSt}>
                        {v.check_in_at ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', fontWeight: 600, color: isInside ? '#16a34a' : '#64748b', background: isInside ? '#dcfce7' : '#f1f5f9', padding: '3px 8px', borderRadius: 20 }}>
                            <Timer size={11} />
                            {formatDuration(v.check_in_at, v.check_out_at || undefined)}
                          </span>
                        ) : <span style={{ color: '#cbd5e1' }}>—</span>}
                      </td>

                      {/* Status */}
                      <td style={tdSt}><StatusBadge status={v.status} /></td>

                      {/* Actions */}
                      {canManage && (
                        <td style={{ ...tdSt, textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: 5, justifyContent: 'center' }}>
                            <button title="View details" onClick={() => setViewVisitor(v)}
                              style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid #e2e8f0', background: '#fff', color: '#6366f1', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Eye size={13} />
                            </button>
                            {v.status === 'approved' && (
                              <button title="Check In" onClick={() => checkInMutation.mutate(v.id)} disabled={checkInMutation.isLoading}
                                style={{ width: 28, height: 28, borderRadius: 7, border: 'none', background: '#dcfce7', color: '#16a34a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <LogIn size={13} />
                              </button>
                            )}
                            {v.status === 'checked_in' && (
                              <button title="Check Out" onClick={() => checkOutMutation.mutate(v.id)} disabled={checkOutMutation.isLoading}
                                style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <LogOut size={13} />
                              </button>
                            )}
                            <button title="Delete" onClick={() => { if (window.confirm('Delete this record?')) deleteMutation.mutate(v.id); }}
                              style={{ width: 28, height: 28, borderRadius: 7, border: 'none', background: '#fee2e2', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination && pagination.total > 0 && (
          <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: '#64748b' }}>
            <span>Total <strong>{pagination.total}</strong> entr{pagination.total !== 1 ? 'ies' : 'y'}</span>
            <span>Page {pagination.current_page} / {pagination.last_page}</span>
          </div>
        )}
      </div>

      <AddVisitorModal show={showAdd} onHide={() => setShowAdd(false)} />
      <DetailModal visitor={viewVisitor} onHide={() => setViewVisitor(null)} canManage={canManage} />
    </div>
  );
};

export default VisitorsPage;
