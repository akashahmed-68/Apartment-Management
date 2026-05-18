import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import {
  TrendingDown, Plus, Search, Edit2, Trash2,
  Tag, BarChart2, List, X, Calendar, Filter,
  ChevronLeft, ChevronRight, DollarSign, TrendingUp,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  useExpenses, useExpenseSummary, useExpenseCategories,
  useCreateExpense, useUpdateExpense, useDeleteExpense,
  useCreateCategory, useDeleteCategory,
} from '@/features/expenses/hooks/useExpenses';
import { formatCurrency, formatDate } from '@/shared/utils/formatters';
import LoadingSpinner from '@/shared/components/DataDisplay/LoadingSpinner';

// ── Expense Form Modal ────────────────────────────────────────────────────────
const ExpenseFormModal = ({ show, onHide, editing = null }) => {
  const { categories } = useExpenseCategories();
  const createMutation = useCreateExpense();
  const updateMutation = useUpdateExpense();

  const today = new Date().toISOString().split('T')[0];
  const blankForm = { title: '', amount: '', expense_date: today, category_id: '', description: '' };

  const [form, setForm] = useState(
    editing
      ? { title: editing.title, amount: editing.amount,
          expense_date: editing.expense_date,
          // store as string for controlled select; convert to '' if null
          category_id: editing.category_id != null ? String(editing.category_id) : '',
          description: editing.description || '' }
      : blankForm
  );

  React.useEffect(() => {
    if (show) {
      if (editing) {
        setForm({
          title:        editing.title,
          amount:       editing.amount,
          expense_date: editing.expense_date,
          category_id:  editing.category_id != null ? String(editing.category_id) : '',
          description:  editing.description || '',
        });
      } else {
        setForm(blankForm);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, editing]);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      amount:      parseFloat(form.amount),
      // send null when no category selected so backend handles it correctly
      category_id: form.category_id !== '' ? parseInt(form.category_id, 10) : null,
    };
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, ...payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    onHide();
  };

  const isLoading = createMutation.isLoading || updateMutation.isLoading;

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton style={{ borderBottom: '1px solid #f1f5f9', padding: '1.25rem 1.5rem' }}>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ background: 'linear-gradient(135deg,#ef4444,#dc2626)', borderRadius: 8, padding: '5px 7px', display: 'flex' }}>
            <TrendingDown size={14} color="#fff" />
          </span>
          {editing ? 'Edit Expense' : 'Add New Expense'}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ padding: '1.5rem' }}>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Title *</label>
            <input className="form-control" required placeholder="e.g. Generator fuel"
              value={form.title} onChange={e => set('title', e.target.value)} />
          </div>
          <div className="row g-3 mb-3">
            <div className="col-6">
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Amount (৳) *</label>
              <input type="number" className="form-control" required min="1" step="0.01"
                placeholder="0.00" value={form.amount} onChange={e => set('amount', e.target.value)} />
            </div>
            <div className="col-6">
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Date *</label>
              <input type="date" className="form-control" required
                value={form.expense_date} onChange={e => set('expense_date', e.target.value)} />
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Category</label>
            <select className="form-select"
              value={form.category_id}
              onChange={e => set('category_id', e.target.value)}>
              <option value="">— No Category —</option>
              {categories.map(c => (
                <option key={c.id} value={String(c.id)}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="mb-4">
            <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Description (optional)</label>
            <textarea className="form-control" rows={2} placeholder="Additional details..."
              value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="d-flex gap-2 justify-content-end">
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onHide}>Cancel</button>
            <button type="submit" className="btn btn-danger btn-sm" disabled={isLoading}>
              {isLoading ? 'Saving...' : editing ? 'Update Expense' : 'Add Expense'}
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

// ── Category Manager Modal ────────────────────────────────────────────────────
const CategoryModal = ({ show, onHide }) => {
  const { categories, isLoading } = useExpenseCategories();
  const createMutation = useCreateCategory();
  const deleteMutation = useDeleteCategory();
  const [name,  setName]  = useState('');
  const [color, setColor] = useState('#6366f1');

  const handleAdd = async (e) => {
    e.preventDefault();
    await createMutation.mutateAsync({ name: name.trim(), color });
    setName('');
    setColor('#6366f1');
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton style={{ borderBottom: '1px solid #f1f5f9', padding: '1.25rem 1.5rem' }}>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', borderRadius: 8, padding: '5px 7px', display: 'flex' }}>
            <Tag size={14} color="#fff" />
          </span>
          Manage Categories
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ padding: '1.5rem' }}>
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: 8, marginBottom: '1.25rem' }}>
          <input className="form-control" placeholder="New category name" required
            value={name} onChange={e => setName(e.target.value)} />
          <input type="color" className="form-control form-control-color" style={{ width: 48, flexShrink: 0 }}
            value={color} onChange={e => setColor(e.target.value)} title="Pick color" />
          <button type="submit" className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}
            disabled={createMutation.isLoading}>
            <Plus size={14} />
          </button>
        </form>

        {isLoading ? <LoadingSpinner /> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {categories.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', textAlign: 'center', padding: '1rem 0' }}>
                No categories yet. Add one above.
              </p>
            ) : categories.map(c => (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                <div style={{ width: 14, height: 14, borderRadius: 4, background: c.color, flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500, color: '#1e293b' }}>{c.name}</span>
                <button
                  style={{ width: 28, height: 28, borderRadius: 6, border: 'none', background: '#fee2e2', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  onClick={() => { if (window.confirm(`Delete category "${c.name}"?`)) deleteMutation.mutate(c.id); }}>
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

// ── Summary Tab ───────────────────────────────────────────────────────────────
const SummaryTab = ({ month }) => {
  const { summary, isLoading } = useExpenseSummary(month);

  if (isLoading) return <div style={{ padding: '3rem' }}><LoadingSpinner /></div>;
  if (!summary)  return null;

  const maxCat = Math.max(...(summary.categories || []).map(c => c.total), 1);

  return (
    <div className="row g-3">
      {/* Monthly Overview */}
      <div className="col-md-5">
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #f1f5f9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #f1f5f9' }}>
            <h5 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>Monthly Overview</h5>
          </div>
          <div style={{ padding: '0.5rem 1.25rem' }}>
            {[
              { label: 'Total Income',   value: summary.total_income,  icon: TrendingUp,   color: '#16a34a', bg: '#dcfce7' },
              { label: 'Total Expenses', value: summary.total_expense, icon: TrendingDown, color: '#dc2626', bg: '#fee2e2' },
              { label: 'Net Profit',     value: summary.net_profit,    icon: DollarSign,
                color: summary.net_profit >= 0 ? '#16a34a' : '#dc2626',
                bg:    summary.net_profit >= 0 ? '#dcfce7' : '#fee2e2' },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: row.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <row.icon size={15} color={row.color} />
                  </div>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>{row.label}</span>
                </div>
                <span style={{ fontWeight: 700, fontSize: '0.95rem', color: row.color }}>
                  {row.label === 'Net Profit' && summary.net_profit < 0 ? '-' : ''}
                  {formatCurrency(Math.abs(row.value))}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="col-md-7">
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #f1f5f9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #f1f5f9' }}>
            <h5 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>Expenses by Category</h5>
          </div>
          <div style={{ padding: '1rem 1.25rem' }}>
            {summary.categories?.filter(c => c.total > 0).length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.875rem', textAlign: 'center', padding: '1.5rem 0', margin: 0 }}>
                No expenses recorded this month.
              </p>
            ) : (
              summary.categories?.filter(c => c.total > 0).map(cat => (
                <div key={cat.category} style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 2, background: cat.color }} />
                      <span style={{ color: '#374151', fontWeight: 500 }}>{cat.category}</span>
                      <span style={{ color: '#94a3b8' }}>({cat.count} item{cat.count !== 1 ? 's' : ''})</span>
                    </div>
                    <span style={{ fontWeight: 700, color: '#0f172a' }}>{formatCurrency(cat.total)}</span>
                  </div>
                  <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(cat.total / maxCat) * 100}%`, background: cat.color, borderRadius: 3, transition: 'width 0.4s ease' }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const ExpensesPage = () => {
  const { hasPermission } = useAuth();
  const today    = new Date();
  const defMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

  const [tab,            setTab]            = useState('list');
  const [month,          setMonth]          = useState(defMonth);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search,         setSearch]         = useState('');
  const [page,           setPage]           = useState(1);
  const [showForm,       setShowForm]       = useState(false);
  const [editExpense,    setEditExpense]    = useState(null);
  const [showCatModal,   setShowCatModal]   = useState(false);

  const { expenses, pagination, isLoading } = useExpenses({
    month:       month          || undefined,
    // categoryFilter is already a string id; send as-is (backend casts to int)
    category_id: categoryFilter || undefined,
    search:      search         || undefined,
    page,
  });
  const { categories } = useExpenseCategories();
  const deleteMutation = useDeleteExpense();
  const canManage = hasPermission('manage-rent');

  const resetPage = (setter) => (val) => { setter(val); setPage(1); };

  const openAdd  = () => { setEditExpense(null); setShowForm(true); };
  const openEdit = (exp) => { setEditExpense(exp); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditExpense(null); };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Expenses</h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem', margin: '2px 0 0' }}>Track and manage building expenses</p>
        </div>
        {canManage && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#fff', color: '#374151', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}
              onClick={() => setShowCatModal(true)}>
              <Tag size={13} /> Categories
            </button>
            <button
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: '#fff', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 8px rgba(239,68,68,0.35)' }}
              onClick={openAdd}>
              <Plus size={15} /> Add Expense
            </button>
          </div>
        )}
      </div>

      {/* Tabs + Month picker */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {[
          { key: 'list',    label: 'List',    icon: List },
          { key: 'summary', label: 'Summary', icon: BarChart2 },
        ].map(t => (
          <button key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', borderRadius: 8, fontSize: '0.83rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
              border: tab === t.key ? 'none' : '1.5px solid #e2e8f0',
              background: tab === t.key ? 'linear-gradient(135deg,#ef4444,#dc2626)' : '#fff',
              color: tab === t.key ? '#fff' : '#64748b',
              boxShadow: tab === t.key ? '0 2px 6px rgba(239,68,68,0.3)' : 'none',
            }}>
            <t.icon size={14} />{t.label}
          </button>
        ))}

        {/* Month picker */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '5px 10px' }}>
          <Calendar size={13} color="#6366f1" />
          <input type="month"
            style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.85rem', color: '#1e293b', fontWeight: 500 }}
            value={month}
            onChange={e => { setMonth(e.target.value); setPage(1); }} />
          {month !== defMonth && (
            <button onClick={() => { setMonth(defMonth); setPage(1); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0, display: 'flex' }}>
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {tab === 'summary' ? (
        <SummaryTab month={month} />
      ) : (
        <>
          {/* Filters */}
          <div style={{ background: '#fff', borderRadius: 14, padding: '0.75rem 1rem', marginBottom: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: '0.82rem', fontWeight: 600 }}>
              <Filter size={13} /> Filters
            </div>

            {/* Category filter — key fix: compare string values */}
            <select
              style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: '5px 10px', fontSize: '0.83rem', color: '#1e293b', background: '#f8fafc', outline: 'none', minWidth: 160 }}
              value={categoryFilter}
              onChange={e => resetPage(setCategoryFilter)(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(c => (
                <option key={c.id} value={String(c.id)}>{c.name}</option>
              ))}
            </select>

            {/* Search */}
            <div style={{ position: 'relative', flex: 1, minWidth: 180, maxWidth: 280 }}>
              <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
              <input
                style={{ width: '100%', paddingLeft: 30, paddingRight: search ? 28 : 10, height: 34, border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.83rem', outline: 'none', background: '#f8fafc', color: '#1e293b' }}
                placeholder="Search expenses..."
                value={search}
                onChange={e => resetPage(setSearch)(e.target.value)} />
              {search && (
                <button onClick={() => resetPage(setSearch)('')}
                  style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0, display: 'flex' }}>
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Active filter chips */}
            {categoryFilter && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#ede9fe', borderRadius: 20, padding: '3px 10px', fontSize: '0.75rem', fontWeight: 600, color: '#6366f1' }}>
                {categories.find(c => String(c.id) === categoryFilter)?.name || 'Category'}
                <button onClick={() => resetPage(setCategoryFilter)('')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', padding: 0, display: 'flex', marginLeft: 2 }}>
                  <X size={11} />
                </button>
              </div>
            )}
          </div>

          {/* Table */}
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
            {isLoading ? (
              <div style={{ padding: '3rem' }}><LoadingSpinner /></div>
            ) : expenses.length === 0 ? (
              <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: 16, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                  <TrendingDown size={28} color="#94a3b8" />
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1e293b', marginBottom: 6 }}>No expenses found</div>
                <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                  {canManage ? 'Click "Add Expense" to record a new expense.' : 'No expenses recorded for this period.'}
                </div>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      {['Title', 'Category', 'Amount', 'Date', 'Added By', ...(canManage ? ['Actions'] : [])].map(h => (
                        <th key={h} style={{ padding: '10px 14px', fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textAlign: h === 'Actions' ? 'center' : 'left', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((exp, idx) => (
                      <tr key={exp.id}
                        style={{ borderBottom: idx < expenses.length - 1 ? '1px solid #f1f5f9' : 'none', transition: 'background 0.1s' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#fafbff'}
                        onMouseLeave={e => e.currentTarget.style.background = ''}>
                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f172a' }}>{exp.title}</div>
                          {exp.description && (
                            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 2, maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                              title={exp.description}>{exp.description}</div>
                          )}
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          {exp.category_name ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', background: '#f1f5f9', padding: '3px 10px', borderRadius: 20, fontWeight: 500, color: '#374151' }}>
                              <span style={{ width: 8, height: 8, borderRadius: 2, background: exp.category_color, display: 'inline-block', flexShrink: 0 }} />
                              {exp.category_name}
                            </span>
                          ) : (
                            <span style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>—</span>
                          )}
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <span style={{ fontWeight: 700, color: '#dc2626', fontSize: '0.9rem' }}>
                            {formatCurrency(exp.amount)}
                          </span>
                        </td>
                        <td style={{ padding: '12px 14px', fontSize: '0.825rem', color: '#64748b' }}>
                          {formatDate(exp.expense_date)}
                        </td>
                        <td style={{ padding: '12px 14px', fontSize: '0.8rem', color: '#64748b' }}>
                          {exp.created_by_name || '—'}
                        </td>
                        {canManage && (
                          <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                              <button onClick={() => openEdit(exp)} title="Edit"
                                style={{ width: 30, height: 30, borderRadius: 8, border: 'none', background: '#f1f5f9', color: '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Edit2 size={13} />
                              </button>
                              <button
                                onClick={() => { if (window.confirm('Delete this expense?')) deleteMutation.mutate(exp.id); }}
                                title="Delete"
                                style={{ width: 30, height: 30, borderRadius: 8, border: 'none', background: '#fee2e2', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Trash2 size={13} />
                              </button>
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
                  Total <strong>{pagination.total}</strong> expense{pagination.total !== 1 ? 's' : ''}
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
        </>
      )}

      <ExpenseFormModal show={showForm} onHide={closeForm} editing={editExpense} />
      <CategoryModal show={showCatModal} onHide={() => setShowCatModal(false)} />
    </div>
  );
};

export default ExpensesPage;
