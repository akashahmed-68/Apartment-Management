import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { Plus, Download, Search, TrendingUp, DollarSign, Clock, CheckCircle, Eye, Check, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePayments, useUpdatePaymentStatus } from '@/features/payments/hooks/usePayments';
import PaymentForm from '@/features/payments/components/PaymentForm';
import LoadingSpinner from '@/shared/components/DataDisplay/LoadingSpinner';
import { formatCurrency, formatDate } from '@/shared/utils/formatters';
import { thStyle, tdStyle, AptBadge } from '@/shared/components/DataDisplay/TableStyles';

const statusClass = {
  completed: 'badge-status-completed',
  pending: 'badge-status-pending',
  failed: 'badge-status-failed',
  refunded: 'badge-status-inactive',
};
const methodLabel = {
  bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket',
  bank_transfer: 'Bank Transfer', card: 'Card', cash: 'Cash',
};

const PaymentsPage = () => {
  const { hasPermission } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [viewPayment, setViewPayment] = useState(null);
  
  const updateStatusMutation = useUpdatePaymentStatus();

  // Paginated list (filtered)
  const { payments, pagination, isLoading, error, refetch } = usePayments({
    search: search || undefined,
    status: statusFilter || undefined,
    page,
    per_page: 15,
  });

  // All payments for stats — separate query with no filters, large page size
  const { payments: allPayments } = usePayments({ per_page: 500, page: 1 });

  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const totalCollected = allPayments.filter(p => p.status === 'completed').reduce((s, p) => s + parseFloat(p.amount || 0), 0);
  const totalPending   = allPayments.filter(p => p.status === 'pending').reduce((s, p) => s + parseFloat(p.amount || 0), 0);
  const paidThisMonth  = allPayments.filter(p => {
    if (p.status !== 'completed' || !p.payment_date) return false;
    const d = new Date(p.payment_date);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  }).length;
  const lateCount = allPayments.filter(p => parseFloat(p.late_fee) > 0).length;

  const handleStatusFilter = (val) => {
    setStatusFilter(val);
    setPage(1);
  };

  const handleSearch = (val) => {
    setSearch(val);
    setPage(1);
  };

  const handleApprove = async (paymentId) => {
    if (window.confirm('Approve this payment?')) {
      await updateStatusMutation.mutateAsync({ id: paymentId, status: 'completed' });
    }
  };

  const handleReject = async (paymentId) => {
    if (window.confirm('Reject this payment? This will mark it as failed.')) {
      await updateStatusMutation.mutateAsync({ id: paymentId, status: 'failed' });
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-subtitle">Track rent payments and financial transactions</p>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary"
            onClick={() => window.open(`${import.meta.env.VITE_API_URL}/payments/export`, '_blank')}
          >
            <Download size={15} /> Export
          </button>
          {hasPermission('manage-rent') && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={15} /> Record Payment
            </button>
          )}
        </div>
      </div>

      {/* Summary cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="stat-card">
            <div className="stat-card-icon success"><CheckCircle size={20} /></div>
            <div className="stat-card-value">{formatCurrency(totalCollected)}</div>
            <div className="stat-card-label">Collected</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="stat-card">
            <div className="stat-card-icon warning"><Clock size={20} /></div>
            <div className="stat-card-value">{formatCurrency(totalPending)}</div>
            <div className="stat-card-label">Pending</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="stat-card">
            <div className="stat-card-icon info"><DollarSign size={20} /></div>
            <div className="stat-card-value">{paidThisMonth}</div>
            <div className="stat-card-label">Paid This Month</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="stat-card">
            <div className="stat-card-icon danger"><TrendingUp size={20} /></div>
            <div className="stat-card-value">{lateCount}</div>
            <div className="stat-card-label">Late Payments</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header d-flex align-items-center gap-3 flex-wrap">
          <h5 className="card-header-title mb-0 me-auto">Payment History</h5>
          <select
            className="form-select form-select-sm"
            style={{ width: 140 }}
            value={statusFilter}
            onChange={e => handleStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <div className="position-relative">
            <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', pointerEvents: 'none' }} />
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search payments..."
              style={{ paddingLeft: '2.25rem', width: 220 }}
              value={search}
              onChange={e => handleSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="card-body p-0">
          {isLoading ? (
            <LoadingSpinner />
          ) : error ? (
            <div className="empty-state">
              <div className="empty-state-icon"><DollarSign size={24} /></div>
              <div className="empty-state-title">Failed to load payments</div>
              <div className="empty-state-text">{error?.response?.data?.error?.message || 'Something went wrong. Please try again.'}</div>
              <button className="btn btn-sm btn-primary mt-2" onClick={refetch}>Retry</button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table mb-0" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
                <thead>
                  <tr>
                    <th style={thStyle}>Tenant</th>
                    <th style={thStyle}>Building</th>
                    <th style={thStyle}>Apartment</th>
                    <th style={thStyle}>Amount</th>
                    <th style={thStyle}>Method</th>
                    <th style={thStyle}>Status</th>
                    <th style={thStyle}>Paid Date</th>
                    <th style={{ ...thStyle, width: 120, textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment, idx) => (
                    <tr key={payment.id}
                      style={{ borderBottom: idx < payments.length - 1 ? '1px solid var(--gray-100)' : 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                      onMouseLeave={e => e.currentTarget.style.background = ''}
                    >
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-800)' }}>
                          {payment.tenant || payment.resident_name || payment.apartment?.resident_name || <span style={{ color: 'var(--gray-300)' }}>—</span>}
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--gray-700)', fontWeight: 600 }}>
                          {payment.building_name || payment.apartment?.building_name || '—'}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        {payment.apartment_number ? (
                          <AptBadge number={payment.apartment_number} />
                        ) : payment.apartment?.number ? (
                          <AptBadge number={payment.apartment.number} />
                        ) : (
                          <span style={{ color: 'var(--gray-300)', fontSize: '0.85rem' }}>—</span>
                        )}
                      </td>
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--gray-900)' }}>{formatCurrency(payment.amount)}</div>
                        {payment.months_paid && payment.months_paid > 1 && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--primary)', marginTop: 2 }}>
                            {payment.months_paid} months
                          </div>
                        )}
                        {parseFloat(payment.late_fee) > 0 && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--danger)', marginTop: 2 }}>+{formatCurrency(payment.late_fee)} late fee</div>
                        )}
                      </td>
                      <td style={tdStyle}>
                        <span style={{ fontSize: '0.8rem', background: 'var(--gray-100)', padding: '0.2em 0.6em', borderRadius: 6, color: 'var(--gray-600)' }}>
                          {methodLabel[payment.payment_method] || payment.payment_method}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <span className={`badge ${statusClass[payment.status] || 'badge-status-pending'}`}>
                          {payment.status ? payment.status.charAt(0).toUpperCase() + payment.status.slice(1) : 'Unknown'}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <span style={{ fontSize: '0.825rem', color: 'var(--gray-600)' }}>
                          {payment.payment_date ? formatDate(payment.payment_date) : <span style={{ color: 'var(--gray-300)' }}>—</span>}
                        </span>
                      </td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>
                        <div className="d-flex gap-1 justify-content-center">
                          {payment.status === 'pending' && hasPermission('manage-rent') && (
                            <>
                              <button 
                                className="btn btn-sm btn-success" 
                                onClick={() => handleApprove(payment.id)}
                                title="Approve Payment"
                                disabled={updateStatusMutation.isLoading}
                              >
                                <Check size={13} />
                              </button>
                              <button 
                                className="btn btn-sm btn-danger" 
                                onClick={() => handleReject(payment.id)}
                                title="Reject Payment"
                                disabled={updateStatusMutation.isLoading}
                              >
                                <X size={13} />
                              </button>
                            </>
                          )}
                          <button 
                            className="btn btn-sm btn-outline-secondary" 
                            onClick={() => setViewPayment(payment)}
                            title="View Receipt"
                          >
                            <Eye size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!isLoading && !error && payments.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon"><DollarSign size={24} /></div>
              <div className="empty-state-title">No payments found</div>
              <div className="empty-state-text">
                {statusFilter || search ? 'Try adjusting your filters' : 'Record your first payment to get started'}
              </div>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination && pagination.last_page > 1 && (
          <div className="card-footer d-flex justify-content-between align-items-center">
            <small className="text-muted">
              Page {pagination.current_page} of {pagination.last_page} ({pagination.total} total)
            </small>
            <div className="d-flex gap-2">
              <button
                className="btn btn-sm btn-outline-secondary"
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
              >
                Previous
              </button>
              <button
                className="btn btn-sm btn-outline-secondary"
                disabled={page >= pagination.last_page}
                onClick={() => setPage(p => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Record Payment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <PaymentForm onSuccess={() => { setShowModal(false); refetch(); }} />
        </Modal.Body>
      </Modal>

      {/* Receipt / View Modal */}
      <Modal show={!!viewPayment} onHide={() => setViewPayment(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Payment Receipt</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {viewPayment && (
            <div>
              <div className="text-center mb-4">
                <div style={{ fontSize: '2rem' }}>🧾</div>
                <h5 style={{ fontWeight: 700 }}>Payment Receipt</h5>
                <span className={`badge ${statusClass[viewPayment.status] || 'badge-status-pending'}`}>
                  {viewPayment.status ? viewPayment.status.charAt(0).toUpperCase() + viewPayment.status.slice(1) : 'Unknown'}
                </span>
              </div>
              {[
                { label: 'Tenant', value: viewPayment.tenant || viewPayment.resident_name || viewPayment.apartment?.resident_name || '—' },
                { label: 'Building', value: viewPayment.building_name || viewPayment.apartment?.building_name || '—' },
                { label: 'Apartment', value: `Apt ${viewPayment.apartment_number || viewPayment.apartment}` },
                { label: 'Amount', value: formatCurrency(viewPayment.amount) },
                { label: 'Late Fee', value: parseFloat(viewPayment.late_fee) > 0 ? formatCurrency(viewPayment.late_fee) : 'None' },
                { label: 'Method', value: methodLabel[viewPayment.payment_method] || viewPayment.payment_method },
                { label: 'Paid Date', value: viewPayment.payment_date ? formatDate(viewPayment.payment_date) : '—' },
                { label: 'Notes', value: viewPayment.notes || '—' },
              ].map(row => (
                <div key={row.label} className="d-flex justify-content-between py-2" style={{ borderBottom: '1px solid var(--gray-100)', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--gray-500)' }}>{row.label}</span>
                  <span style={{ fontWeight: 600 }}>{row.value}</span>
                </div>
              ))}
              <div className="d-grid mt-4">
                <button className="btn btn-outline-primary" onClick={() => window.print()}>
                  <Download size={15} /> Print Receipt
                </button>
              </div>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default PaymentsPage;
