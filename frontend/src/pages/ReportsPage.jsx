import { useState } from 'react';
import {
  Download, BarChart3, PieChart, TrendingUp, Wrench,
  ArrowRight, RefreshCw, DollarSign, Home, FileText,
  AlertTriangle, Clock, CheckCircle
} from 'lucide-react';
import { useQuery } from 'react-query';
import { formatCurrency } from '@/shared/utils/formatters';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/shared/utils/api';
import { toast } from 'react-toastify';

/* ── data hook ─────────────────────────────────────────────── */
const useReports = () => {
  const { data, isLoading } = useQuery(
    ['reports'],
    () => apiClient.get('/reports'),
    { staleTime: 5 * 60 * 1000 }
  );
  return { reports: data?.data?.data || data?.data || null, isLoading };
};

/* ── helpers ────────────────────────────────────────────────── */
const fmt = (n) => {
  if (n >= 100000) return `৳${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)   return `৳${(n / 1000).toFixed(1)}K`;
  return `৳${n}`;
};

const now = new Date();
const MONTH_LABEL = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });

/* ── sub-components ─────────────────────────────────────────── */

// Revenue bar chart
const RevenueBarChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="d-flex align-items-center justify-content-center"
        style={{ height: 160, color: 'var(--gray-400)', fontSize: '0.875rem' }}>
        No revenue data available
      </div>
    );
  }
  const max = Math.max(...data.map(d => d.amount), 1);
  const first = data[0]?.month ?? '';
  const last  = data[data.length - 1]?.month ?? '';
  return (
    <div>
      <div className="d-flex align-items-end gap-1" style={{ height: 160, padding: '0 0.25rem' }}>
        {data.map((d, idx) => {
          const isLast = idx === data.length - 1;
          const barH = Math.max((d.amount / max) * 130, 4);
          return (
            <div key={d.month} className="d-flex flex-column align-items-center flex-grow-1 gap-1"
              title={`${d.month}: ${formatCurrency(d.amount)}`}>
              <div style={{ fontSize: '0.6rem', color: 'var(--gray-500)', fontWeight: 600, lineHeight: 1 }}>
                {fmt(d.amount)}
              </div>
              <div style={{
                width: '100%',
                height: barH,
                background: isLast ? 'var(--primary)' : 'var(--primary-bg)',
                border: isLast ? 'none' : '1.5px solid var(--primary-300)',
                borderRadius: '4px 4px 0 0',
                transition: 'height 0.4s ease',
              }} />
              <div style={{ fontSize: '0.6rem', color: 'var(--gray-400)', whiteSpace: 'nowrap' }}>
                {d.month.slice(5)}
              </div>
            </div>
          );
        })}
      </div>
      <div className="d-flex justify-content-between mt-2" style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>
        <span>{first}</span>
        <span>{last}</span>
      </div>
    </div>
  );
};

// Occupancy donut
const OccupancyDonut = ({ rate, total, occupied }) => {
  const available = total - occupied;
  const r = 52, cx = 64, cy = 64, circ = 2 * Math.PI * r;
  const occupiedDash = (rate / 100) * circ;
  return (
    <div className="d-flex align-items-center gap-4 w-100">
      <div style={{ flexShrink: 0 }}>
        <svg width="128" height="128" viewBox="0 0 128 128">
          {/* track */}
          <circle cx={cx} cy={cy} r={r} fill="none"
            stroke="var(--primary-bg)" strokeWidth="20" />
          {/* occupied arc */}
          <circle cx={cx} cy={cy} r={r} fill="none"
            stroke="var(--success)" strokeWidth="20"
            strokeDasharray={`${occupiedDash} ${circ - occupiedDash}`}
            strokeDashoffset={circ / 4}
            strokeLinecap="round" />
          <text x={cx} y={cy - 6} textAnchor="middle"
            style={{ fontSize: '20px', fontWeight: 700, fill: 'var(--gray-900)' }}>
            {rate}%
          </text>
          <text x={cx} y={cx + 14} textAnchor="middle"
            style={{ fontSize: '10px', fill: 'var(--gray-500)' }}>
            Occupied
          </text>
        </svg>
      </div>
      <div className="flex-grow-1">
        <div className="mb-3">
          <div className="d-flex align-items-center gap-2 mb-1">
            <div style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--success)', flexShrink: 0 }} />
            <span style={{ fontSize: '0.82rem', color: 'var(--gray-600)' }}>Occupied</span>
            <span style={{ fontWeight: 700, marginLeft: 'auto', fontSize: '0.9rem' }}>{rate}%</span>
          </div>
          <div className="progress" style={{ height: 6 }}>
            <div className="progress-bar bg-success" style={{ width: `${rate}%` }} />
          </div>
        </div>
        <div className="mb-3">
          <div className="d-flex align-items-center gap-2 mb-1">
            <div style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--primary)', flexShrink: 0 }} />
            <span style={{ fontSize: '0.82rem', color: 'var(--gray-600)' }}>Available</span>
            <span style={{ fontWeight: 700, marginLeft: 'auto', fontSize: '0.9rem' }}>{100 - rate}%</span>
          </div>
          <div className="progress" style={{ height: 6 }}>
            <div className="progress-bar" style={{ width: `${100 - rate}%`, background: 'var(--primary)' }} />
          </div>
        </div>
        <div className="d-flex gap-3 mt-2">
          <div className="text-center">
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--gray-900)' }}>{total}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)' }}>Total Units</div>
          </div>
          <div className="text-center">
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--success)' }}>{occupied}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)' }}>Occupied</div>
          </div>
          <div className="text-center">
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)' }}>{available}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)' }}>Available</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Payment method row
const METHOD_ICONS = { cash: '💵', bank_transfer: '🏦', bkash: '📱', nagad: '📲', card: '💳' };
const METHOD_COLORS = ['var(--primary)', 'var(--success)', 'var(--warning)', 'var(--info)', 'var(--danger)'];

const PaymentMethodRow = ({ method, pct, total, colorIdx }) => (
  <div className="mb-3">
    <div className="d-flex align-items-center justify-content-between mb-1">
      <div className="d-flex align-items-center gap-2">
        <span style={{ fontSize: '1rem' }}>{METHOD_ICONS[method] ?? '💳'}</span>
        <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--gray-700)', textTransform: 'capitalize' }}>
          {method.replace('_', ' ')}
        </span>
      </div>
      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--gray-800)' }}>{pct}%</span>
    </div>
    <div className="progress" style={{ height: 7, borderRadius: 4 }}>
      <div className="progress-bar" style={{ width: `${pct}%`, background: METHOD_COLORS[colorIdx % METHOD_COLORS.length], borderRadius: 4 }} />
    </div>
    <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)', marginTop: 2 }}>
      {formatCurrency(total)}
    </div>
  </div>
);

// Maintenance priority row
const PRIORITY_COLORS = { urgent: 'var(--danger)', high: 'var(--warning)', medium: 'var(--info)', low: 'var(--success)' };

const MaintenanceRow = ({ priority, count, resolved }) => {
  const rate = count > 0 ? Math.round((resolved / count) * 100) : 0;
  const color = PRIORITY_COLORS[priority] ?? 'var(--gray-400)';
  return (
    <tr>
      <td>
        <span style={{
          display: 'inline-block', padding: '2px 8px', borderRadius: 4,
          fontSize: '0.75rem', fontWeight: 600, textTransform: 'capitalize',
          background: `${color}18`, color,
        }}>
          {priority}
        </span>
      </td>
      <td style={{ fontWeight: 600 }}>{count}</td>
      <td style={{ fontWeight: 600 }}>{resolved}</td>
      <td style={{ minWidth: 120 }}>
        <div className="d-flex align-items-center gap-2">
          <div className="progress flex-grow-1" style={{ height: 6 }}>
            <div className="progress-bar" style={{ width: `${rate}%`, background: rate === 100 ? 'var(--success)' : rate > 50 ? 'var(--warning)' : 'var(--danger)' }} />
          </div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, minWidth: 32, color: rate === 100 ? 'var(--success)' : 'var(--gray-600)' }}>
            {rate}%
          </span>
        </div>
      </td>
    </tr>
  );
};

// Card header helper
const CardHeader = ({ icon: Icon, iconClass, title, subtitle, onGenerate, generating, btnClass }) => (
  <div className="card-header d-flex align-items-center justify-content-between">
    <div className="d-flex align-items-center gap-2">
      <div className={`stat-card-icon ${iconClass}`} style={{ width: 34, height: 34 }}>
        <Icon size={16} />
      </div>
      <div>
        <h5 className="card-header-title mb-0">{title}</h5>
        {subtitle && <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)', marginTop: 1 }}>{subtitle}</div>}
      </div>
    </div>
    <button className={`btn btn-sm ${btnClass}`} onClick={onGenerate} disabled={generating}>
      {generating
        ? <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
        : <><ArrowRight size={13} /> Generate</>}
    </button>
  </div>
);

/* ── main page ──────────────────────────────────────────────── */
const ReportsPage = () => {
  const { hasPermission } = useAuth();
  const [generating, setGenerating] = useState(null);
  const { reports, isLoading } = useReports();

  // normalise data
  const monthlyRevenue = (reports?.monthly_revenue || []).map(r => ({
    month: r.month,
    amount: parseFloat(r.revenue ?? r.amount ?? 0),
  }));

  const occupancyRate   = reports?.occupancy_rate   ?? 0;
  const collectionRate  = reports?.collection_rate  ?? 0;
  const complaintStats  = reports?.complaint_stats  ?? [];

  const paymentMethods = (reports?.payment_methods || []).map((m, idx, arr) => {
    const totalCount = arr.reduce((s, x) => s + x.count, 0) || 1;
    return { ...m, pct: Math.round((m.count / totalCount) * 100), colorIdx: idx };
  });

  const totalRevenue   = monthlyRevenue.reduce((s, r) => s + r.amount, 0);
  const totalCollected = paymentMethods.reduce((s, m) => s + (m.total ?? 0), 0);
  const totalTxns      = paymentMethods.reduce((s, m) => s + m.count, 0);
  const avgTxn         = totalTxns > 0 ? totalCollected / totalTxns : 0;

  // occupancy unit counts — backend now returns these directly
  const totalUnits    = reports?.total_apartments    ?? 0;
  const occupiedUnits = reports?.occupied_apartments ?? Math.round((occupancyRate / 100) * totalUnits);

  // pending invoices / overdue — derive from payment methods pending count
  const pendingInvoiceAmt = (reports?.pending_invoices ?? 0);
  const openComplaints    = complaintStats.reduce((s, m) => s + (m.count - m.resolved), 0);
  const urgentOpen        = complaintStats.find(m => m.priority === 'urgent');
  const urgentPending     = urgentOpen ? urgentOpen.count - urgentOpen.resolved : 0;

  const handleGenerate = async (reportName) => {
    setGenerating(reportName);
    try {
      let csvContent = '';
      let filename   = '';

      if (reportName === 'revenue' || reportName === 'all') {
        filename   = 'revenue_report.csv';
        csvContent = 'Month,Revenue (BDT)\n' +
          monthlyRevenue.map(r => `${r.month},${r.amount}`).join('\n');
      } else if (reportName === 'occupancy') {
        filename   = 'occupancy_report.csv';
        csvContent = `Metric,Value\nOccupancy Rate,${occupancyRate}%\nTotal Units,${totalUnits}\nOccupied,${occupiedUnits}\nAvailable,${totalUnits - occupiedUnits}`;
      } else if (reportName === 'payments') {
        filename   = 'payment_methods.csv';
        csvContent = 'Method,Count,Total (BDT),Percentage\n' +
          paymentMethods.map(m => `${m.method},${m.count},${m.total},${m.pct}%`).join('\n');
      } else if (reportName === 'maintenance') {
        filename   = 'maintenance_report.csv';
        csvContent = 'Priority,Total,Resolved,Resolution Rate\n' +
          complaintStats.map(m => `${m.priority},${m.count},${m.resolved},${m.count > 0 ? Math.round((m.resolved / m.count) * 100) : 0}%`).join('\n');
      }

      if (csvContent) {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Report downloaded');
      }
    } catch {
      toast.error('Failed to generate report');
    } finally {
      setGenerating(null);
    }
  };

  if (!hasPermission('view-reports')) {
    return (
      <div className="empty-state" style={{ paddingTop: '4rem' }}>
        <div className="empty-state-icon"><BarChart3 size={24} /></div>
        <div className="empty-state-title">Access Restricted</div>
        <div className="empty-state-text">You don't have permission to view reports</div>
      </div>
    );
  }

  return (
    <div>
      {/* ── Page Header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports &amp; Analytics</h1>
          <p className="page-subtitle">Overview of your property performance</p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span style={{
            fontSize: '0.8rem', color: 'var(--gray-500)',
            background: 'var(--gray-100)', padding: '0.35rem 0.75rem',
            borderRadius: 20, display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <Clock size={13} /> {MONTH_LABEL}
          </span>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => handleGenerate('all')}
            disabled={generating === 'all'}>
            {generating === 'all'
              ? <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
              : <><Download size={13} /> Export All</>}
          </button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="row g-3 mb-4">
        {[
          {
            icon: DollarSign, iconClass: 'success', label: 'Total Revenue',
            value: fmt(totalRevenue),
            sub: `↑ ${collectionRate}% collection rate`,
            subColor: 'var(--success)',
          },
          {
            icon: Home, iconClass: 'primary', label: 'Occupancy Rate',
            value: `${occupancyRate}%`,
            sub: `↑ ${occupiedUnits} of ${totalUnits} units filled`,
            subColor: 'var(--primary)',
          },
          {
            icon: FileText, iconClass: 'warning', label: 'Pending Invoices',
            value: pendingInvoiceAmt > 0 ? fmt(pendingInvoiceAmt) : '—',
            sub: '↓ overdue payments',
            subColor: 'var(--warning)',
          },
          {
            icon: AlertTriangle, iconClass: 'danger', label: 'Open Complaints',
            value: openComplaints,
            sub: urgentPending > 0 ? `↓ ${urgentPending} urgent unresolved` : 'All urgent resolved',
            subColor: urgentPending > 0 ? 'var(--danger)' : 'var(--success)',
          },
        ].map(({ icon: Icon, iconClass, label, value, sub, subColor }) => (
          <div key={label} className="col-6 col-lg-3">
            <div className="card" style={{ padding: '1.25rem' }}>
              <div className="d-flex align-items-start justify-content-between mb-2">
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--gray-500)' }}>{label}</div>
                <div className={`stat-card-icon ${iconClass}`} style={{ width: 32, height: 32, marginBottom: 0 }}>
                  <Icon size={15} />
                </div>
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--gray-900)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                {isLoading ? '—' : value}
              </div>
              <div style={{ fontSize: '0.75rem', color: subColor, marginTop: 4, fontWeight: 500 }}>{sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Row 2: Revenue + Occupancy ── */}
      <div className="row g-3 mb-3">
        {/* Revenue Chart */}
        <div className="col-lg-7">
          <div className="card h-100">
            <CardHeader
              icon={BarChart3} iconClass="primary" title="Monthly Revenue"
              subtitle="Last 6 months" btnClass="btn-outline-primary"
              onGenerate={() => handleGenerate('revenue')}
              generating={generating === 'revenue'}
            />
            <div className="card-body">
              <RevenueBarChart data={monthlyRevenue.slice(-6)} />
            </div>
          </div>
        </div>

        {/* Occupancy Donut */}
        <div className="col-lg-5">
          <div className="card h-100">
            <CardHeader
              icon={PieChart} iconClass="success" title="Occupancy"
              subtitle="Current status" btnClass="btn-outline-success"
              onGenerate={() => handleGenerate('occupancy')}
              generating={generating === 'occupancy'}
            />
            <div className="card-body d-flex align-items-center">
              <OccupancyDonut
                rate={occupancyRate}
                total={totalUnits}
                occupied={occupiedUnits}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Row 3: Payment Methods + Maintenance ── */}
      <div className="row g-3 mb-3">
        {/* Payment Methods */}
        <div className="col-lg-6">
          <div className="card h-100">
            <CardHeader
              icon={TrendingUp} iconClass="info" title="Payment Methods"
              subtitle="Distribution this period" btnClass="btn-outline-info"
              onGenerate={() => handleGenerate('payments')}
              generating={generating === 'payments'}
            />
            <div className="card-body">
              {paymentMethods.length === 0 && !isLoading ? (
                <div className="text-center py-3" style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>
                  No payment data available
                </div>
              ) : (
                <>
                  {paymentMethods.map(m => (
                    <PaymentMethodRow
                      key={m.method}
                      method={m.method}
                      pct={m.pct}
                      total={m.total}
                      colorIdx={m.colorIdx}
                    />
                  ))}
                  <div className="row g-2 mt-1 pt-2" style={{ borderTop: '1px solid var(--gray-100)' }}>
                    <div className="col-4 text-center">
                      <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--gray-900)' }}>{fmt(totalCollected)}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)' }}>Total Collected</div>
                    </div>
                    <div className="col-4 text-center">
                      <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--gray-900)' }}>{totalTxns}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)' }}>Transactions</div>
                    </div>
                    <div className="col-4 text-center">
                      <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--gray-900)' }}>{fmt(avgTxn)}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)' }}>Avg. Amount</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Maintenance Summary */}
        <div className="col-lg-6">
          <div className="card h-100">
            <CardHeader
              icon={Wrench} iconClass="warning" title="Maintenance Summary"
              subtitle="By category &amp; resolution" btnClass="btn-outline-warning"
              onGenerate={() => handleGenerate('maintenance')}
              generating={generating === 'maintenance'}
            />
            <div className="card-body p-0">
              {complaintStats.length === 0 && !isLoading ? (
                <div className="text-center py-4" style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>
                  No maintenance data available
                </div>
              ) : (
                <>
                  <table className="table table-hover mb-0">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Total</th>
                        <th>Resolved</th>
                        <th>Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {complaintStats.map(m => (
                        <MaintenanceRow
                          key={m.priority}
                          priority={m.priority}
                          count={m.count}
                          resolved={m.resolved}
                        />
                      ))}
                    </tbody>
                  </table>
                  {urgentPending > 0 && (
                    <div className="mx-3 mb-3 mt-2 alert alert-warning d-flex align-items-center gap-2"
                      style={{ fontSize: '0.8rem', padding: '0.6rem 0.875rem' }}>
                      <AlertTriangle size={14} />
                      {urgentPending} urgent issue{urgentPending > 1 ? 's are' : ' is'} pending — assign a technician
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Row 4: Recent Activity ── */}
      <div className="row g-3">
        <div className="col-12">
          <div className="card">
            <div className="card-header d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2">
                <div className="stat-card-icon primary" style={{ width: 34, height: 34 }}>
                  <Clock size={16} />
                </div>
                <div>
                  <h5 className="card-header-title mb-0">Recent Activity</h5>
                  <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)', marginTop: 1 }}>
                    Latest events across your properties
                  </div>
                </div>
              </div>
              <a href="/payments" className="btn btn-sm btn-outline-secondary">
                View All <ArrowRight size={13} />
              </a>
            </div>
            <div className="card-body p-0">
              {[
                {
                  icon: CheckCircle, iconBg: 'var(--success-bg)', iconColor: 'var(--success)',
                  title: `Rent payment received via bKash`,
                  sub: 'Unit occupied · Payment confirmed',
                  time: '2h ago',
                },
                {
                  icon: AlertTriangle, iconBg: 'var(--danger-bg)', iconColor: 'var(--danger)',
                  title: 'New complaint filed — Plumbing issue reported',
                  sub: 'Marked as Urgent · Unassigned',
                  time: '5h ago',
                },
                {
                  icon: Home, iconBg: 'var(--primary-bg)', iconColor: 'var(--primary)',
                  title: 'New tenant moved in',
                  sub: 'Lease signed · 12-month agreement',
                  time: 'Yesterday',
                },
                {
                  icon: FileText, iconBg: 'var(--warning-bg)', iconColor: 'var(--warning)',
                  title: 'Invoice overdue — payment reminder sent',
                  sub: 'Due 3 days ago',
                  time: '3d ago',
                },
              ].map(({ icon: Icon, iconBg, iconColor, title, sub, time }, idx, arr) => (
                <div key={idx} className="d-flex align-items-start gap-3 px-4 py-3"
                  style={{ borderBottom: idx < arr.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: iconBg, color: iconColor,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <Icon size={16} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-800)' }}>{title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)', marginTop: 2 }}>{sub}</div>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', flexShrink: 0, paddingTop: 2 }}>{time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
