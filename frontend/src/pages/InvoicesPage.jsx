import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import {
  FileText, Plus, Search, CheckCircle, Clock, AlertTriangle,
  RefreshCw, Zap, Trash2, TrendingUp, DollarSign, Filter, X,
  ChevronLeft, ChevronRight, Calendar, User, Home, Download, Printer,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  useInvoices, useInvoiceSummary, useGenerateInvoices,
  useMarkInvoicePaid, useMarkOverdue, useDeleteInvoice,
} from '@/features/invoices/hooks/useInvoices';
import { formatCurrency, formatDate } from '@/shared/utils/formatters';
import LoadingSpinner from '@/shared/components/DataDisplay/LoadingSpinner';

const statusMeta = {
  paid:      { label: 'Paid',      bg: '#dcfce7', color: '#16a34a', dot: '#22c55e' },
  unpaid:    { label: 'Unpaid',    bg: '#fef9c3', color: '#a16207', dot: '#eab308' },
  overdue:   { label: 'Overdue',   bg: '#fee2e2', color: '#dc2626', dot: '#ef4444' },
  cancelled: { label: 'Cancelled', bg: '#f3f4f6', color: '#6b7280', dot: '#9ca3af' },
};

const StatusBadge = ({ status }) => {
  const m = statusMeta[status] || statusMeta.cancelled;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600,
      background: m.bg, color: m.color,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: m.dot, display: 'inline-block' }} />
      {m.label}
    </span>
  );
};

// ── Generate Modal ────────────────────────────────────────────────────────────
const GenerateModal = ({ show, onHide }) => {
  const today    = new Date();
  const defMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const [month,  setMonth]  = useState(defMonth);
  const [dueDay, setDueDay] = useState(5);
  const [notes,  setNotes]  = useState('');
  const generateMutation = useGenerateInvoices();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await generateMutation.mutateAsync({ month, due_day: dueDay, notes });
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton style={{ borderBottom: '1px solid #f1f5f9', padding: '1.25rem 1.5rem' }}>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', borderRadius: 8, padding: '5px 7px', display: 'flex' }}>
            <Zap size={14} color="#fff" />
          </span>
          Generate Invoices
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ padding: '1.5rem' }}>
        <div style={{ background: '#f8fafc', borderRadius: 10, padding: '0.875rem 1rem', marginBottom: '1.25rem', fontSize: '0.82rem', color: '#64748b', borderLeft: '3px solid #6366f1' }}>
          Invoices will be generated for all active leases in the selected month. Existing invoices will be skipped.
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Select Month *</label>
            <input type="month" className="form-control" required value={month} onChange={e => setMonth(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Due Day of Month *</label>
            <input type="number" className="form-control" min={1} max={28} required value={dueDay} onChange={e => setDueDay(Number(e.target.value))} />
            <div className="form-text">Any day between 1 and 28</div>
          </div>
          <div className="mb-4">
            <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Notes (optional)</label>
            <textarea className="form-control" rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. April 2026 rent" />
          </div>
          <div className="d-flex gap-2 justify-content-end">
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onHide}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={generateMutation.isLoading}>
              {generateMutation.isLoading
                ? <><RefreshCw size={13} style={{ marginRight: 4 }} />Generating...</>
                : <><Zap size={13} style={{ marginRight: 4 }} />Generate</>}
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

// ── Mark Paid Modal ───────────────────────────────────────────────────────────
const MarkPaidModal = ({ invoice, onHide }) => {
  const [method, setMethod] = useState('cash');
  const [txId,   setTxId]   = useState('');
  const [date,   setDate]   = useState(new Date().toISOString().split('T')[0]);
  const markPaidMutation = useMarkInvoicePaid();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await markPaidMutation.mutateAsync({ id: invoice.id, payment_method: method, transaction_id: txId || undefined, paid_date: date });
    onHide();
  };

  return (
    <Modal show={!!invoice} onHide={onHide} centered>
      <Modal.Header closeButton style={{ borderBottom: '1px solid #f1f5f9', padding: '1.25rem 1.5rem' }}>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ background: 'linear-gradient(135deg,#22c55e,#16a34a)', borderRadius: 8, padding: '5px 7px', display: 'flex' }}>
            <CheckCircle size={14} color="#fff" />
          </span>
          Mark as Paid
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ padding: '1.5rem' }}>
        {invoice && (
          <>
            <div style={{ background: '#f8fafc', borderRadius: 12, padding: '1rem', marginBottom: '1.25rem' }}>
              {[
                { label: 'Resident',  value: invoice.resident_name,              icon: <User size={13} /> },
                { label: 'Apartment', value: `Apt ${invoice.apartment_number}`,  icon: <Home size={13} /> },
                { label: 'Amount',    value: formatCurrency(invoice.amount),      icon: <DollarSign size={13} />, highlight: true },
              ].map((row, i, arr) => (
                <div key={row.label} className="d-flex justify-content-between align-items-center"
                  style={{ padding: '6px 0', borderBottom: i < arr.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                  <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 5 }}>{row.icon}{row.label}</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: row.highlight ? 700 : 600, color: row.highlight ? '#16a34a' : '#1e293b' }}>{row.value}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Payment Method *</label>
                <select className="form-select" value={method} onChange={e => setMethod(e.target.value)}>
                  <option value="cash">Cash</option>
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                  <option value="rocket">Rocket</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="card">Card</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Transaction ID (optional)</label>
                <input className="form-control" placeholder="bKash/Nagad transaction ID" value={txId} onChange={e => setTxId(e.target.value)} />
              </div>
              <div className="mb-4">
                <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Payment Date *</label>
                <input type="date" className="form-control" required value={date} onChange={e => setDate(e.target.value)} />
              </div>
              <div className="d-flex gap-2 justify-content-end">
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onHide}>Cancel</button>
                <button type="submit" className="btn btn-success btn-sm" disabled={markPaidMutation.isLoading}>
                  {markPaidMutation.isLoading ? 'Saving...' : <><CheckCircle size={13} style={{ marginRight: 4 }} />Confirm Paid</>}
                </button>
              </div>
            </form>
          </>
        )}
      </Modal.Body>
    </Modal>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const InvoicesPage = () => {
  const { hasPermission } = useAuth();
  const [month,        setMonth]        = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search,       setSearch]       = useState('');
  const [page,         setPage]         = useState(1);
  const [showGenerate, setShowGenerate] = useState(false);
  const [payInvoice,   setPayInvoice]   = useState(null);

  const invoiceParams = {
    month:  month        || undefined,
    status: statusFilter || undefined,
    search: search       || undefined,
    page,
  };
  const { invoices, pagination, isLoading, error } = useInvoices(invoiceParams);
  const today    = new Date();
  const curMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const { summary } = useInvoiceSummary(month || curMonth);
  const markOverdueMutation = useMarkOverdue();
  const deleteMutation      = useDeleteInvoice();
  const canManage = hasPermission('manage-rent');

  const handleDownload = (invoiceId) => {
    const token = localStorage.getItem('auth_token');
    const url = `${import.meta.env.VITE_API_URL}/invoices/${invoiceId}/download`;
    window.open(`${url}?token=${token}`, '_blank');
  };

  const handlePrint = (invoiceId) => {
    const token = localStorage.getItem('auth_token');
    const url = `${import.meta.env.VITE_API_URL}/invoices/${invoiceId}/download`;
    const printWindow = window.open(`${url}?token=${token}`, '_blank');
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  };

  const resetPage = (setter) => (val) => { setter(val); setPage(1); };

  const summaryCards = [
    { label: 'Total Invoices', value: summary?.total   ?? 0,                       icon: FileText,      grad: 'linear-gradient(135deg,#6366f1,#8b5cf6)' },
    { label: 'Paid',           value: summary?.paid    ?? 0,                       icon: CheckCircle,   grad: 'linear-gradient(135deg,#22c55e,#16a34a)' },
    { label: 'Unpaid',         value: summary?.unpaid  ?? 0,                       icon: Clock,         grad: 'linear-gradient(135deg,#f59e0b,#d97706)' },
    { label: 'Overdue',        value: summary?.overdue ?? 0,                       icon: AlertTriangle, grad: 'linear-gradient(135deg,#ef4444,#dc2626)' },
    { label: 'Total Billed',   value: formatCurrency(summary?.total_amount ?? 0),  icon: DollarSign,    grad: 'linear-gradient(135deg,#0ea5e9,#0284c7)' },
    { label: 'Collected',      value: formatCurrency(summary?.collected    ?? 0),  icon: TrendingUp,    grad: 'linear-gradient(135deg,#10b981,#059669)' },
  ];

  const statusOptions = [
    { v: '',           l: 'All' },
    { v: 'unpaid',     l: 'Unpaid' },
    { v: 'paid',       l: 'Paid' },
    { v: 'overdue',    l: 'Overdue' },
    { v: 'cancelled',  l: 'Cancelled' },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Invoices</h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem', margin: '2px 0 0' }}>Manage and track rent invoices</p>
        </div>
        {canManage && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 8, border: '1.5px solid #f59e0b', background: '#fffbeb', color: '#b45309', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}
              onClick={() => markOverdueMutation.mutate()}
              disabled={markOverdueMutation.isLoading}>
              <AlertTriangle size={13} />
              {markOverdueMutation.isLoading ? 'Marking...' : 'Mark Overdue'}
            </button>
            <button
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 8px rgba(99,102,241,0.35)' }}
              onClick={() => setShowGenerate(true)}>
              <Plus size={15} /> Generate Invoice
            </button>
          </div>
        )}
      </div>

      {/* Error display */}
      {error && (
        <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.85rem', color: '#dc2626' }}>
          Error loading invoices: {error?.response?.data?.error?.message || error?.message || String(error)}
        </div>
      )}

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.875rem', marginBottom: '1.5rem' }}>
        {summaryCards.map(s => (
          <div key={s.label} style={{ background: '#fff', borderRadius: 14, padding: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: s.grad, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <s.icon size={17} color="#fff" />
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ background: '#fff', borderRadius: 14, padding: '0.875rem 1rem', marginBottom: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: '0.82rem', fontWeight: 600 }}>
          <Filter size={13} /> Filters
        </div>

        {/* Month picker */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '5px 10px' }}>
          <Calendar size={13} color="#6366f1" />
          <input type="month"
            style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.85rem', color: month ? '#1e293b' : '#94a3b8', fontWeight: 500 }}
            value={month}
            onChange={e => resetPage(setMonth)(e.target.value)} />
          {month && (
            <button onClick={() => resetPage(setMonth)('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0, display: 'flex' }}>
              <X size={12} />
            </button>
          )}
        </div>

        {/* Status pills */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {statusOptions.map(opt => (
            <button key={opt.v}
              onClick={() => resetPage(setStatusFilter)(opt.v)}
              style={{
                padding: '4px 12px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                border: statusFilter === opt.v ? '1.5px solid #6366f1' : '1.5px solid #e2e8f0',
                background: statusFilter === opt.v ? '#ede9fe' : '#f8fafc',
                color: statusFilter === opt.v ? '#6366f1' : '#64748b',
              }}>
              {opt.l}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: 180, maxWidth: 280 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
          <input
            style={{ width: '100%', paddingLeft: 30, paddingRight: search ? 28 : 10, height: 34, border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.83rem', outline: 'none', background: '#f8fafc', color: '#1e293b' }}
            placeholder="Search resident or apartment..."
            value={search}
            onChange={e => resetPage(setSearch)(e.target.value)} />
          {search && (
            <button onClick={() => resetPage(setSearch)('')}
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0, display: 'flex' }}>
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Table Card */}
      <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
        {isLoading ? (
          <div style={{ padding: '3rem' }}><LoadingSpinner /></div>
        ) : invoices.length === 0 ? (
          <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <FileText size={28} color="#94a3b8" />
            </div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1e293b', marginBottom: 6 }}>No invoices found</div>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
              {canManage ? 'Click "Generate Invoice" to create invoices for this month.' : 'No invoices available for this period.'}
            </div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['#', 'Resident', 'Apartment', 'Amount', 'Due Date', 'Status', 'Paid At', ...(canManage ? ['Actions'] : [])].map(h => (
                    <th key={h} style={{ padding: '10px 14px', fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textAlign: h === 'Actions' ? 'center' : 'left', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv, idx) => (
                  <tr key={inv.id}
                    style={{ borderBottom: idx < invoices.length - 1 ? '1px solid #f1f5f9' : 'none', transition: 'background 0.1s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fafbff'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}>
                    <td style={{ padding: '12px 14px', fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>#{inv.id}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f172a' }}>{inv.resident_name || '—'}</div>
                      {inv.resident_phone && <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 2 }}>{inv.resident_phone}</div>}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'inline-flex', flexDirection: 'column', background: '#f1f5f9', borderRadius: 8, padding: '4px 10px' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1e293b' }}>Apt {inv.apartment_number}</span>
                        {inv.building_name && <span style={{ fontSize: '0.68rem', color: '#64748b' }}>{inv.building_name}</span>}
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>{formatCurrency(inv.amount)}</span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontSize: '0.82rem', color: '#334155' }}>{formatDate(inv.due_date)}</div>
                      {inv.status === 'overdue' && (
                        <div style={{ fontSize: '0.68rem', color: '#ef4444', marginTop: 2, fontWeight: 600 }}>Past due</div>
                      )}
                    </td>
                    <td style={{ padding: '12px 14px' }}><StatusBadge status={inv.status} /></td>
                    <td style={{ padding: '12px 14px', fontSize: '0.8rem', color: '#64748b' }}>
                      {inv.paid_at ? formatDate(inv.paid_at) : <span style={{ color: '#cbd5e1' }}>—</span>}
                    </td>
                    {canManage && (
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                          <button onClick={() => handleDownload(inv.id)} title="Download Invoice"
                            style={{ width: 30, height: 30, borderRadius: 8, border: 'none', background: '#dbeafe', color: '#2563eb', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Download size={14} />
                          </button>
                          <button onClick={() => handlePrint(inv.id)} title="Print Invoice"
                            style={{ width: 30, height: 30, borderRadius: 8, border: 'none', background: '#f3e8ff', color: '#9333ea', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Printer size={14} />
                          </button>
                          {inv.status !== 'paid' && inv.status !== 'cancelled' && (
                            <button onClick={() => setPayInvoice(inv)} title="Mark as Paid"
                              style={{ width: 30, height: 30, borderRadius: 8, border: 'none', background: '#dcfce7', color: '#16a34a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <CheckCircle size={14} />
                            </button>
                          )}
                          {inv.status !== 'paid' && (
                            <button onClick={() => { if (window.confirm('Delete this invoice?')) deleteMutation.mutate(inv.id); }} title="Delete"
                              style={{ width: 30, height: 30, borderRadius: 8, border: 'none', background: '#fee2e2', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.total > 0 && (
          <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Total <strong>{pagination.total}</strong> invoice{pagination.total !== 1 ? 's' : ''}
            </span>
            {pagination.last_page > 1 && (
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
                  style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #e2e8f0', background: page <= 1 ? '#f8fafc' : '#fff', color: page <= 1 ? '#cbd5e1' : '#374151', cursor: page <= 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronLeft size={14} />
                </button>
                <span style={{ fontSize: '0.8rem', color: '#374151', fontWeight: 600, padding: '0 4px' }}>
                  {page} / {pagination.last_page}
                </span>
                <button onClick={() => setPage(p => Math.min(pagination.last_page, p + 1))} disabled={page >= pagination.last_page}
                  style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #e2e8f0', background: page >= pagination.last_page ? '#f8fafc' : '#fff', color: page >= pagination.last_page ? '#cbd5e1' : '#374151', cursor: page >= pagination.last_page ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <GenerateModal show={showGenerate} onHide={() => setShowGenerate(false)} />
      <MarkPaidModal invoice={payInvoice} onHide={() => setPayInvoice(null)} />
    </div>
  );
};

export default InvoicesPage;
