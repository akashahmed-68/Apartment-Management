import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import {
  Users, Plus, Edit2, Trash2, ClipboardList,
  BarChart2, CheckCircle, XCircle, Clock, Umbrella, Save,
} from 'lucide-react';
import { useQuery } from 'react-query';
import { useAuth } from '@/context/AuthContext';
import {
  useStaff, useAttendance, useAttendanceReport,
  useCreateStaff, useUpdateStaff, useDeleteStaff, useSaveAttendance,
} from '@/features/staff/hooks/useStaff';
import { apiClient } from '@/shared/utils/api';
import { formatCurrency, formatDate } from '@/shared/utils/formatters';
import LoadingSpinner from '@/shared/components/DataDisplay/LoadingSpinner';
import { thStyle, tdStyle } from '@/shared/components/DataDisplay/TableStyles';

const ROLES = ['Security Guard', 'Cleaner', 'Electrician', 'Plumber', 'Lift Operator', 'Driver', 'Gardner', 'Cook', 'Other'];

const statusMeta = {
  present:  { label: 'Present',  cls: 'bg-success',          icon: CheckCircle },
  absent:   { label: 'Absent',   cls: 'bg-danger',           icon: XCircle     },
  half_day: { label: 'Half Day', cls: 'bg-warning text-dark', icon: Clock      },
  leave:    { label: 'Leave',    cls: 'bg-info text-white',   icon: Umbrella   },
};

// ── Staff Form Modal ──────────────────────────────────────────────────────────
const StaffFormModal = ({ show, onHide, editing = null }) => {
  const createMutation = useCreateStaff();
  const updateMutation = useUpdateStaff();

  const { data: buildingsData } = useQuery(
    ['buildings'],
    () => apiClient.get('/buildings'),
    { staleTime: 60 * 1000 }
  );
  const buildings = buildingsData?.data?.buildings || [];

  const blank = { name: '', role: 'Security Guard', phone: '', salary: '', joined_at: '', building_id: '' };
  const [form, setForm] = useState(editing
    ? { name: editing.name, role: editing.role, phone: editing.phone || '',
        salary: editing.salary, joined_at: editing.joined_at || '', building_id: editing.building_id || '' }
    : blank
  );

  React.useEffect(() => {
    setForm(editing
      ? { name: editing.name, role: editing.role, phone: editing.phone || '',
          salary: editing.salary, joined_at: editing.joined_at || '', building_id: editing.building_id || '' }
      : blank
    );
  }, [editing]);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const isLoading = createMutation.isLoading || updateMutation.isLoading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, salary: parseFloat(form.salary) || 0 };
    if (editing) await updateMutation.mutateAsync({ id: editing.id, ...payload });
    else         await createMutation.mutateAsync(payload);
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700 }}>
          <Users size={15} style={{ marginRight: 6 }} />
          {editing ? 'Edit Staff' : 'Add New Staff'}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Full Name *</label>
            <input className="form-control" required value={form.name}
              onChange={e => set('name', e.target.value)} placeholder="Full name" />
          </div>
          <div className="row g-3 mb-3">
            <div className="col-6">
              <label className="form-label">Role *</label>
              <select className="form-select" value={form.role} onChange={e => set('role', e.target.value)}>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="col-6">
              <label className="form-label">Phone</label>
              <input className="form-control" value={form.phone}
                onChange={e => set('phone', e.target.value)} placeholder="01XXXXXXXXX" />
            </div>
          </div>
          <div className="row g-3 mb-4">
            <div className="col-6">
              <label className="form-label">Monthly Salary (৳)</label>
              <input type="number" className="form-control" min="0" step="100"
                value={form.salary} onChange={e => set('salary', e.target.value)} placeholder="0" />
            </div>
            <div className="col-6">
              <label className="form-label">Joining Date</label>
              <input type="date" className="form-control" value={form.joined_at}
                onChange={e => set('joined_at', e.target.value)} />
            </div>
          </div>
          {buildings.length > 1 && (
            <div className="mb-4">
              <label className="form-label">Building</label>
              <select className="form-select" value={form.building_id} onChange={e => set('building_id', e.target.value)}>
                <option value="">All Buildings</option>
                {buildings.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
          )}
          <div className="d-flex gap-2 justify-content-end">
            <button type="button" className="btn btn-outline-secondary" onClick={onHide}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Saving...' : editing ? 'Update' : 'Add Staff'}
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

// ── Staff List Tab ────────────────────────────────────────────────────────────
const StaffListTab = ({ canManage }) => {
  const { staff, isLoading } = useStaff();
  const deleteMutation = useDeleteStaff();
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);

  const active   = staff.filter(s => s.is_active);
  const inactive = staff.filter(s => !s.is_active);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
          {active.length} active staff member{active.length !== 1 ? 's' : ''}
        </div>
        {canManage && (
          <button className="btn btn-primary btn-sm" onClick={() => { setEditing(null); setShowForm(true); }}>
            <Plus size={14} /> Add Staff
          </button>
        )}
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="card">
          <div className="card-body p-0">
            {staff.length === 0 ? (
              <div className="empty-state py-4">
                <div className="empty-state-icon"><Users size={22} /></div>
                <div className="empty-state-title">No staff members found</div>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table mb-0" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Name</th>
                      <th style={thStyle}>Role</th>
                      <th style={thStyle}>Phone</th>
                      <th style={thStyle}>Salary</th>
                      <th style={thStyle}>Joined</th>
                      <th style={thStyle}>Status</th>
                      {canManage && <th style={{ ...thStyle, width: 90, textAlign: 'center' }}>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {staff.map((s, idx) => (
                      <tr key={s.id}
                        style={{ opacity: s.is_active ? 1 : 0.5, borderBottom: idx < staff.length - 1 ? '1px solid var(--gray-100)' : 'none' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                        onMouseLeave={e => e.currentTarget.style.background = ''}
                      >
                        <td style={tdStyle}>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-800)' }}>{s.name}</div>
                          {s.building_name && (
                            <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)', marginTop: 2 }}>{s.building_name}</div>
                          )}
                        </td>
                        <td style={{ ...tdStyle, fontSize: '0.875rem' }}>{s.role}</td>
                        <td style={{ ...tdStyle, fontSize: '0.8rem', color: 'var(--gray-500)' }}>{s.phone || '—'}</td>
                        <td style={tdStyle}>
                          <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>{formatCurrency(s.salary)}</span>
                        </td>
                        <td style={{ ...tdStyle, fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                          {s.joined_at ? formatDate(s.joined_at) : '—'}
                        </td>
                        <td style={tdStyle}>
                          <span className={`badge ${s.is_active ? 'bg-success' : 'bg-secondary'}`}>
                            {s.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        {canManage && (
                          <td style={{ ...tdStyle, textAlign: 'center' }}>
                            <div className="d-flex gap-1 justify-content-center">
                              <button className="btn btn-sm btn-outline-secondary" onClick={() => { setEditing(s); setShowForm(true); }}>
                                <Edit2 size={13} />
                              </button>
                              {s.is_active && (
                                <button className="btn btn-sm btn-outline-danger"
                                  onClick={() => { if (window.confirm(`Deactivate ${s.name}?`)) deleteMutation.mutate(s.id); }}>
                                  <Trash2 size={13} />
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
          </div>
        </div>
      )}

      <StaffFormModal show={showForm} onHide={() => { setShowForm(false); setEditing(null); }} editing={editing} />
    </>
  );
};

// ── Attendance Tab ────────────────────────────────────────────────────────────
const AttendanceTab = ({ canManage }) => {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const { attendance, isLoading } = useAttendance(date);
  const saveMutation = useSaveAttendance();

  // Local state for edits
  const [records, setRecords] = useState({});

  React.useEffect(() => {
    const init = {};
    attendance.forEach(a => {
      init[a.id] = {
        staff_id: a.id,
        status:   a.attendance_status || 'present',
        note:     a.attendance_note   || '',
      };
    });
    setRecords(init);
  }, [attendance]);

  const setRecord = (staffId, field, value) => {
    setRecords(p => ({ ...p, [staffId]: { ...p[staffId], staff_id: staffId, [field]: value } }));
  };

  const handleSave = async () => {
    await saveMutation.mutateAsync({ date, records: Object.values(records) });
  };

  const summary = Object.values(records).reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
        <div>
          <label className="form-label mb-1" style={{ fontSize: '0.8rem' }}>Select Date</label>
          <input type="date" className="form-control form-control-sm" style={{ maxWidth: 180 }}
            value={date} onChange={e => setDate(e.target.value)} max={today} />
        </div>
        {/* Summary pills */}
        <div className="d-flex gap-2 flex-wrap ms-auto">
          {Object.entries(statusMeta).map(([key, meta]) => (
            <span key={key} className={`badge ${meta.cls}`} style={{ fontSize: '0.78rem', padding: '0.4em 0.7em' }}>
              {meta.label}: {summary[key] || 0}
            </span>
          ))}
        </div>
      </div>

      {isLoading ? <LoadingSpinner /> : attendance.length === 0 ? (
        <div className="empty-state py-4">
          <div className="empty-state-icon"><ClipboardList size={22} /></div>
          <div className="empty-state-title">No active staff found</div>
        </div>
      ) : (
        <div className="card">
          <div className="card-body p-0">
            <table className="table mb-0" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
              <thead>
                <tr>
                  <th style={thStyle}>Name</th>
                  <th style={thStyle}>Role</th>
                  <th style={{ ...thStyle, width: 200 }}>Attendance</th>
                  <th style={thStyle}>Note</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((s, idx) => {
                  const rec = records[s.id] || { status: 'present', note: '' };
                  return (
                    <tr key={s.id}
                      style={{ borderBottom: idx < attendance.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                      <td style={tdStyle}>
                        <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{s.name}</span>
                      </td>
                      <td style={{ ...tdStyle, fontSize: '0.8rem', color: 'var(--gray-500)' }}>{s.role}</td>
                      <td style={tdStyle}>
                        <div className="d-flex gap-1 flex-wrap">
                          {Object.entries(statusMeta).map(([key, meta]) => {
                            const Icon = meta.icon;
                            const active = rec.status === key;
                            return (
                              <button key={key} type="button"
                                className={`btn btn-sm ${active ? meta.cls.replace('bg-', 'btn-') : 'btn-outline-secondary'}`}
                                style={{ fontSize: '0.72rem', padding: '0.2em 0.5em' }}
                                onClick={() => canManage && setRecord(s.id, 'status', key)}
                                disabled={!canManage}>
                                <Icon size={11} style={{ marginRight: 2 }} />
                                {meta.label}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <input className="form-control form-control-sm" placeholder="Note..."
                          value={rec.note || ''} disabled={!canManage}
                          onChange={e => setRecord(s.id, 'note', e.target.value)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {canManage && (
            <div className="card-footer d-flex justify-content-end">
              <button className="btn btn-success btn-sm" onClick={handleSave} disabled={saveMutation.isLoading}>
                <Save size={14} style={{ marginRight: 4 }} />
                {saveMutation.isLoading ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Report Tab ────────────────────────────────────────────────────────────────
const ReportTab = () => {
  const today    = new Date();
  const defMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const [month, setMonth] = useState(defMonth);
  const { report, isLoading } = useAttendanceReport(month);

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
        <div>
          <label className="form-label mb-1" style={{ fontSize: '0.8rem' }}>Select Month</label>
          <input type="month" className="form-control form-control-sm" style={{ maxWidth: 180 }}
            value={month} onChange={e => setMonth(e.target.value)} />
        </div>
        {report && (
          <div className="ms-auto text-end">
            <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>Total Payable Salary</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--success)' }}>
              {formatCurrency(report.total_salary || 0)}
            </div>
          </div>
        )}
      </div>

      {isLoading ? <LoadingSpinner /> : !report ? null : (
        <div className="card">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table mb-0" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
                <thead>
                  <tr>
                    <th style={thStyle}>Name</th>
                    <th style={thStyle}>Role</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>Present</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>Absent</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>Half Day</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>Leave</th>
                    <th style={thStyle}>Base Salary</th>
                    <th style={thStyle}>Payable Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {report.report?.map((r, idx) => (
                    <tr key={r.id}
                      style={{ borderBottom: idx < report.report.length - 1 ? '1px solid var(--gray-100)' : 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                      onMouseLeave={e => e.currentTarget.style.background = ''}
                    >
                      <td style={tdStyle}>
                        <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-800)' }}>{r.name}</span>
                      </td>
                      <td style={{ ...tdStyle, fontSize: '0.8rem', color: 'var(--gray-500)' }}>{r.role}</td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}><span className="badge bg-success">{r.present}</span></td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}><span className="badge bg-danger">{r.absent}</span></td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}><span className="badge bg-warning text-dark">{r.half_day}</span></td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}><span className="badge bg-info">{r.leave}</span></td>
                      <td style={{ ...tdStyle, fontSize: '0.875rem' }}>{formatCurrency(r.salary)}</td>
                      <td style={tdStyle}>
                        <span style={{ fontWeight: 700, color: 'var(--success)' }}>{formatCurrency(r.calculated_salary)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot style={{ background: 'var(--gray-50)' }}>
                  <tr>
                    <td colSpan={7} style={{ ...tdStyle, fontWeight: 700, fontSize: '0.875rem', textAlign: 'right' }}>
                      Total Payable:
                    </td>
                    <td style={{ ...tdStyle, fontWeight: 700, color: 'var(--success)' }}>
                      {formatCurrency(report.total_salary || 0)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const StaffPage = () => {
  const { hasPermission } = useAuth();
  const [tab, setTab] = useState('list');
  const canManage = hasPermission('manage-tenants') || hasPermission('manage-apartments');

  const tabs = [
    { key: 'list',       label: 'Staff List',   icon: Users         },
    { key: 'attendance', label: 'Attendance',   icon: ClipboardList },
    { key: 'report',     label: 'Salary Report', icon: BarChart2    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Staff Management</h1>
          <p className="page-subtitle">Manage staff attendance and salary</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="d-flex gap-2 mb-4">
        {tabs.map(t => (
          <button key={t.key}
            className={`btn btn-sm ${tab === t.key ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setTab(t.key)}>
            <t.icon size={14} style={{ marginRight: 4 }} />{t.label}
          </button>
        ))}
      </div>

      {tab === 'list'       && <StaffListTab  canManage={canManage} />}
      {tab === 'attendance' && <AttendanceTab canManage={canManage} />}
      {tab === 'report'     && <ReportTab />}
    </div>
  );
};

export default StaffPage;
