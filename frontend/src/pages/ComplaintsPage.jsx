import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import {
  Plus, Search, MessageSquare, AlertTriangle, CheckCircle,
  Clock, Eye, Trash2, UserCheck, Star,
} from 'lucide-react';
import {
  useComplaints, useUpdateComplaintStatus, useDeleteComplaint,
  useAssignComplaint, useRateComplaint, useComplaintStaff,
} from '@/features/complaints/hooks/useComplaints';
import ComplaintForm from '@/features/complaints/components/ComplaintForm';
import LoadingSpinner from '@/shared/components/DataDisplay/LoadingSpinner';
import { formatDate } from '@/shared/utils/formatters';
import { useAuth } from '@/context/AuthContext';
import { thStyle, tdStyle, AptBadge } from '@/shared/components/DataDisplay/TableStyles';

const priorityClass = {
  urgent: 'badge-priority-urgent', high: 'badge-priority-high',
  medium: 'badge-priority-medium', low: 'badge-priority-low',
};
const statusClass = {
  open: 'badge-status-open', in_progress: 'badge-status-in_progress', resolved: 'badge-status-resolved',
};
const statusLabel = { open: 'Open', in_progress: 'In Progress', resolved: 'Resolved' };

// ── Star Rating Component ─────────────────────────────────────────────────────
const StarRating = ({ value, onChange, readonly = false }) => (
  <div className="d-flex gap-1">
    {[1, 2, 3, 4, 5].map(n => (
      <button key={n} type="button"
        style={{
          background: 'none', border: 'none', padding: '2px', cursor: readonly ? 'default' : 'pointer',
          color: n <= (value || 0) ? '#f59e0b' : 'var(--gray-300)',
          fontSize: '1.25rem', lineHeight: 1,
        }}
        onClick={() => !readonly && onChange && onChange(n)}
        aria-label={`${n} star`}>
        ★
      </button>
    ))}
  </div>
);

// ── Rate Modal ────────────────────────────────────────────────────────────────
const RateModal = ({ complaint, onHide }) => {
  const [rating, setRating] = useState(0);
  const rateMutation = useRateComplaint();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) return;
    await rateMutation.mutateAsync({ id: complaint.id, rating });
    onHide();
  };

  return (
    <Modal show={!!complaint} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700 }}>
          <Star size={16} style={{ marginRight: 6, color: '#f59e0b' }} />
          Rate Service Quality
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {complaint && (
          <form onSubmit={handleSubmit}>
            <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '1rem' }}>
            <strong>{complaint.title}</strong> — How would you rate the resolution quality?
            </p>
            <div className="text-center mb-4">
              <StarRating value={rating} onChange={setRating} />
              <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginTop: 6 }}>
                {rating === 0 && 'Select a star rating'}
                {rating === 1 && 'Very Poor'}
                {rating === 2 && 'Poor'}
                {rating === 3 && 'Average'}
                {rating === 4 && 'Good'}
                {rating === 5 && 'Excellent!'}
              </div>
            </div>
            <div className="d-flex gap-2 justify-content-end">
              <button type="button" className="btn btn-outline-secondary" onClick={onHide}>Cancel</button>
              <button type="submit" className="btn btn-warning" disabled={!rating || rateMutation.isLoading}>
                {rateMutation.isLoading ? 'Saving...' : 'Submit Rating'}
              </button>
            </div>
          </form>
        )}
      </Modal.Body>
    </Modal>
  );
};

// ── View / Detail Modal ───────────────────────────────────────────────────────
const ViewModal = ({ complaint, onHide, onRate, canManage }) => {
  const { staff } = useComplaintStaff();
  const assignMutation = useAssignComplaint();

  if (!complaint) return null;

  const handleAssign = (userId) => {
    assignMutation.mutate({ id: complaint.id, assignedTo: userId ? parseInt(userId) : null });
  };

  const isResolved = ['resolved', 'completed', 'closed'].includes(complaint.status);

  return (
    <Modal show={!!complaint} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700 }}>Complaint Details</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {/* Header */}
        <div className="d-flex align-items-start gap-3 mb-4">
          <div style={{ flex: 1 }}>
            <h5 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>{complaint.title}</h5>
            <div className="d-flex gap-2 flex-wrap">
              <span className={`badge ${priorityClass[complaint.priority]}`}>{complaint.priority}</span>
              <span className={`badge ${statusClass[complaint.status] || 'bg-secondary'}`}>
                {statusLabel[complaint.status] || complaint.status}
              </span>
              {complaint.apartment_number && (
                <span style={{ background: 'var(--primary-bg)', color: 'var(--primary)', padding: '0.2em 0.6em', borderRadius: 6, fontSize: '0.78rem', fontWeight: 600 }}>
                  Apt {complaint.apartment_number}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mb-4 p-3 rounded" style={{ background: 'var(--gray-50)', fontSize: '0.875rem', color: 'var(--gray-700)', lineHeight: 1.6 }}>
          {complaint.description}
        </div>

        {/* Info rows */}
        {[
          { label: 'Reported by',  value: complaint.tenant || '—' },
          { label: 'Submitted',    value: formatDate(complaint.created_at) },
          { label: 'Resolved at',  value: complaint.resolved_at ? formatDate(complaint.resolved_at) : '—' },
        ].map(row => (
          <div key={row.label} className="d-flex justify-content-between py-2"
            style={{ borderBottom: '1px solid var(--gray-100)', fontSize: '0.875rem' }}>
            <span style={{ color: 'var(--gray-500)' }}>{row.label}</span>
            <span style={{ fontWeight: 500 }}>{row.value}</span>
          </div>
        ))}

        {/* Assign Technician */}
        {canManage && (
          <div className="mt-4">
            <label className="form-label d-flex align-items-center gap-2" style={{ fontWeight: 600, fontSize: '0.875rem' }}>
              <UserCheck size={15} /> Assign Technician
            </label>
            <select className="form-select form-select-sm"
              value={complaint.assigned_to || ''}
              onChange={e => handleAssign(e.target.value)}
              disabled={assignMutation.isLoading}>
              <option value="">— Not assigned —</option>
              {staff.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.role || 'user'})
                </option>
              ))}
            </select>
            {complaint.assigned_to_name && (
              <div style={{ fontSize: '0.78rem', color: 'var(--success)', marginTop: 4 }}>
                ✓ Currently assigned: {complaint.assigned_to_name}
              </div>
            )}
          </div>
        )}

        {/* Rating section */}
        <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--gray-100)' }}>
          <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 8 }}>
            <Star size={14} style={{ marginRight: 4, color: '#f59e0b' }} />
            Service Quality
          </div>
          {complaint.rating ? (
            <div className="d-flex align-items-center gap-2">
              <StarRating value={complaint.rating} readonly />
              <span style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                {complaint.rated_at ? formatDate(complaint.rated_at) : ''}
              </span>
            </div>
          ) : isResolved ? (
            <div className="d-flex align-items-center gap-3">
              <span style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>Not rated yet</span>
              <button className="btn btn-sm btn-outline-warning" onClick={() => { onHide(); onRate(complaint); }}>
                <Star size={13} /> Rate
              </button>
            </div>
          ) : (
            <span style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>Resolved complaints can be rated</span>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const ComplaintsPage = () => {
  const { hasPermission } = useAuth();
  const [search,       setSearch]       = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal,    setShowModal]    = useState(false);
  const [viewComplaint, setViewComplaint] = useState(null);
  const [rateComplaint, setRateComplaint] = useState(null);

  const { complaints, isLoading } = useComplaints({
    search: search || undefined,
    status: statusFilter || undefined,
  });
  const updateStatusMutation = useUpdateComplaintStatus();
  const deleteMutation       = useDeleteComplaint();

  const canManage = hasPermission('manage-complaints');

  const handleStatusChange = (complaint, newStatus) => {
    updateStatusMutation.mutate({ id: complaint.id, status: newStatus });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Complaints</h1>
          <p className="page-subtitle">Manage tenant complaints and maintenance requests</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={15} /> New Complaint
        </button>
      </div>

      {/* Summary */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Open',        value: complaints.filter(c => c.status === 'open').length,        icon: AlertTriangle, color: 'warning' },
          { label: 'In Progress', value: complaints.filter(c => c.status === 'in_progress').length, icon: Clock,         color: 'info' },
          { label: 'Resolved',    value: complaints.filter(c => c.status === 'resolved').length,    icon: CheckCircle,   color: 'success' },
          { label: 'Urgent',      value: complaints.filter(c => c.priority === 'urgent').length,    icon: MessageSquare, color: 'danger' },
        ].map(s => (
          <div key={s.label} className="col-6 col-md-3">
            <div className="stat-card">
              <div className={`stat-card-icon ${s.color}`}><s.icon size={20} /></div>
              <div className="stat-card-value">{s.value}</div>
              <div className="stat-card-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header d-flex align-items-center gap-3 flex-wrap">
          <h5 className="card-header-title mb-0 me-auto">All Complaints</h5>
          <select className="form-select form-select-sm" style={{ width: 140 }}
            value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
          <div className="position-relative">
            <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', pointerEvents: 'none' }} />
            <input type="text" className="form-control form-control-sm" placeholder="Search..."
              style={{ paddingLeft: '2.25rem', width: 200 }}
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="card-body p-0">
          {isLoading ? <LoadingSpinner /> : (
            <div className="table-responsive">
              <table className="table mb-0" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
                <thead>
                  <tr>
                    <th style={thStyle}>Complaint</th>
                    <th style={thStyle}>Apartment</th>
                    <th style={thStyle}>Tenant</th>
                    <th style={thStyle}>Priority</th>
                    <th style={thStyle}>Assigned To</th>
                    <th style={thStyle}>Rating</th>
                    <th style={thStyle}>Status</th>
                    <th style={thStyle}>Date</th>
                    <th style={{ ...thStyle, width: 90, textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((c, idx) => (
                    <tr key={c.id}
                      style={{ borderBottom: idx < complaints.length - 1 ? '1px solid var(--gray-100)' : 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                      onMouseLeave={e => e.currentTarget.style.background = ''}
                    >
                      <td style={{ ...tdStyle, maxWidth: 220 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-800)' }}>{c.title}</div>
                        <div className="text-truncate" style={{ fontSize: '0.72rem', color: 'var(--gray-400)', maxWidth: 200, marginTop: 2 }}>
                          {c.description}
                        </div>
                      </td>
                      <td style={tdStyle}>
                        {c.apartment_number
                          ? <AptBadge number={c.apartment_number} />
                          : <span style={{ color: 'var(--gray-300)' }}>—</span>}
                      </td>
                      <td style={{ ...tdStyle, fontSize: '0.875rem' }}>{c.tenant || '—'}</td>
                      <td style={tdStyle}>
                        <span className={`badge ${priorityClass[c.priority]}`}>
                          {c.priority.charAt(0).toUpperCase() + c.priority.slice(1)}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        {c.assigned_to_name
                          ? <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 500 }}>✓ {c.assigned_to_name}</span>
                          : <span style={{ color: 'var(--gray-300)', fontSize: '0.8rem' }}>—</span>}
                      </td>
                      <td style={tdStyle}>
                        {c.rating
                          ? <StarRating value={c.rating} readonly />
                          : ['resolved', 'completed', 'closed'].includes(c.status)
                            ? <button className="btn btn-sm btn-outline-warning py-0 px-1" style={{ fontSize: '0.72rem' }} onClick={() => setRateComplaint(c)}>
                                <Star size={11} /> Rate
                              </button>
                            : <span style={{ color: 'var(--gray-300)', fontSize: '0.8rem' }}>—</span>}
                      </td>
                      <td style={tdStyle}>
                        {canManage ? (
                          <select className="form-select form-select-sm" style={{ width: 130, fontSize: '0.78rem' }}
                            value={c.status} onChange={e => handleStatusChange(c, e.target.value)}>
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        ) : (
                          <span className={`badge ${statusClass[c.status] || 'bg-secondary'}`}>
                            {statusLabel[c.status] || c.status}
                          </span>
                        )}
                      </td>
                      <td style={{ ...tdStyle, fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                        {formatDate(c.created_at)}
                      </td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>
                        <div className="d-flex gap-1 justify-content-center">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => setViewComplaint(c)} title="View details">
                            <Eye size={13} />
                          </button>
                          {canManage && (
                            <button className="btn btn-sm btn-outline-danger"
                              onClick={() => { if (window.confirm(`Delete complaint "${c.title}"?`)) deleteMutation.mutate(c.id); }}
                              title="Delete">
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!isLoading && complaints.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon"><MessageSquare size={24} /></div>
              <div className="empty-state-title">No complaints found</div>
              <div className="empty-state-text">Try adjusting your filters</div>
            </div>
          )}
        </div>
      </div>

      {/* New Complaint Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Submit New Complaint</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ComplaintForm onSuccess={() => setShowModal(false)} />
        </Modal.Body>
      </Modal>

      {/* View / Detail Modal */}
      <ViewModal
        complaint={viewComplaint}
        onHide={() => setViewComplaint(null)}
        onRate={(c) => setRateComplaint(c)}
        canManage={canManage}
      />

      {/* Rate Modal */}
      <RateModal
        complaint={rateComplaint}
        onHide={() => setRateComplaint(null)}
      />
    </div>
  );
};

export default ComplaintsPage;
