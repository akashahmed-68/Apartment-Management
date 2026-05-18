import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import {
  Bell, Plus, Trash2, AlertTriangle, BarChart2,
  CheckCircle, Clock, X, Vote,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  useNotices, useCreateNotice, useDeleteNotice,
  usePolls, useCreatePoll, useVote, useClosePoll, useDeletePoll,
} from '@/features/noticeboard/hooks/useNoticeBoard';
import { formatDate } from '@/shared/utils/formatters';
import LoadingSpinner from '@/shared/components/DataDisplay/LoadingSpinner';

// ── Notice Form Modal ─────────────────────────────────────────────────────────
const NoticeFormModal = ({ show, onHide }) => {
  const createMutation = useCreateNotice();
  const [form, setForm] = useState({ title: '', body: '', priority: 'normal', expires_at: '' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createMutation.mutateAsync({ ...form, expires_at: form.expires_at || null });
    setForm({ title: '', body: '', priority: 'normal', expires_at: '' });
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700 }}>
          <Bell size={15} style={{ marginRight: 6 }} /> Post New Notice
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Title *</label>
            <input className="form-control" required placeholder="Notice title"
              value={form.title} onChange={e => set('title', e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label">Details *</label>
            <textarea className="form-control" rows={4} required
              placeholder="Notice details..."
              value={form.body} onChange={e => set('body', e.target.value)} />
          </div>
          <div className="row g-3 mb-4">
            <div className="col-6">
              <label className="form-label">Priority</label>
              <select className="form-select" value={form.priority} onChange={e => set('priority', e.target.value)}>
                <option value="normal">Normal</option>
                <option value="urgent">Urgent 🚨</option>
              </select>
            </div>
            <div className="col-6">
              <label className="form-label">Expires At (optional)</label>
              <input type="datetime-local" className="form-control"
                value={form.expires_at} onChange={e => set('expires_at', e.target.value)} />
            </div>
          </div>
          <div className="d-flex gap-2 justify-content-end">
            <button type="button" className="btn btn-outline-secondary" onClick={onHide}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={createMutation.isLoading}>
              {createMutation.isLoading ? 'Publishing...' : 'Publish Notice'}
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

// ── Poll Form Modal ───────────────────────────────────────────────────────────
const PollFormModal = ({ show, onHide }) => {
  const createMutation = useCreatePoll();
  const [question, setQuestion] = useState('');
  const [options,  setOptions]  = useState(['', '']);
  const [endsAt,   setEndsAt]   = useState('');

  const addOption    = () => setOptions(p => [...p, '']);
  const removeOption = (i) => setOptions(p => p.filter((_, idx) => idx !== i));
  const setOption    = (i, v) => setOptions(p => p.map((o, idx) => idx === i ? v : o));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validOptions = options.filter(o => o.trim());
    if (validOptions.length < 2) { return; }
    await createMutation.mutateAsync({
      question,
      options: validOptions,
      ends_at: endsAt || null,
    });
    setQuestion(''); setOptions(['', '']); setEndsAt('');
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700 }}>
          <Vote size={15} style={{ marginRight: 6 }} /> Create New Poll
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Question *</label>
            <textarea className="form-control" rows={2} required
              placeholder="Ask residents a question..."
              value={question} onChange={e => setQuestion(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label">Options * (at least 2)</label>
            {options.map((opt, i) => (
              <div key={i} className="d-flex gap-2 mb-2">
                <input className="form-control form-control-sm" placeholder={`Option ${i + 1}`}
                  value={opt} onChange={e => setOption(i, e.target.value)} />
                {options.length > 2 && (
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeOption(i)}>
                    <X size={13} />
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="btn btn-sm btn-outline-secondary mt-1" onClick={addOption}>
              <Plus size={13} /> Add Option
            </button>
          </div>
          <div className="mb-4">
            <label className="form-label">Poll Ends At (optional)</label>
            <input type="datetime-local" className="form-control"
              value={endsAt} onChange={e => setEndsAt(e.target.value)} />
          </div>
          <div className="d-flex gap-2 justify-content-end">
            <button type="button" className="btn btn-outline-secondary" onClick={onHide}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={createMutation.isLoading}>
              {createMutation.isLoading ? 'Creating...' : 'Create Poll'}
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

// ── Poll Card ─────────────────────────────────────────────────────────────────
const PollCard = ({ poll, canManage }) => {
  const voteMutation  = useVote();
  const closeMutation = useClosePoll();
  const deleteMutation = useDeletePoll();
  const [selected, setSelected] = useState(poll.my_vote_option_id || null);

  const totalVotes = poll.total_votes || 0;
  const isEnded    = !poll.is_active || (poll.ends_at && new Date(poll.ends_at) < new Date());
  const hasVoted   = poll.has_voted;

  const handleVote = async (optionId) => {
    if (hasVoted || isEnded) return;
    setSelected(optionId);
    await voteMutation.mutateAsync({ pollId: poll.id, optionId });
  };

  return (
    <div className="card mb-3">
      <div className="card-body">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--gray-800)', lineHeight: 1.4 }}>
              {poll.question}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 4 }}>
              {poll.created_by_name} · {formatDate(poll.created_at)}
              {poll.ends_at && ` · Ends: ${formatDate(poll.ends_at)}`}
            </div>
          </div>
          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            <span className={`badge ${isEnded ? 'bg-secondary' : 'bg-success'}`} style={{ fontSize: '0.7rem' }}>
              {isEnded ? 'Closed' : 'Active'}
            </span>
            {canManage && (
              <div className="d-flex gap-1">
                {!isEnded && (
                  <button className="btn btn-sm btn-outline-warning py-0 px-1"
                    style={{ fontSize: '0.72rem' }}
                    onClick={() => closeMutation.mutate(poll.id)}
                    title="Close Poll">
                    <Clock size={11} />
                  </button>
                )}
                <button className="btn btn-sm btn-outline-danger py-0 px-1"
                  onClick={() => { if (window.confirm('Delete this poll?')) deleteMutation.mutate(poll.id); }}
                  title="Delete">
                  <Trash2 size={11} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Options */}
        <div className="d-flex flex-column gap-2">
          {poll.options?.map(opt => {
            const pct      = totalVotes > 0 ? Math.round((opt.vote_count / totalVotes) * 100) : 0;
            const isMyVote = selected === opt.id || poll.my_vote_option_id === opt.id;
            const showBar  = hasVoted || isEnded;

            return (
              <div key={opt.id}>
                <button type="button"
                  className={`w-100 text-start border rounded p-2 position-relative overflow-hidden`}
                  style={{
                    background: isMyVote ? 'var(--primary-bg)' : 'var(--gray-50)',
                    borderColor: isMyVote ? 'var(--primary)' : 'var(--gray-200)',
                    cursor: hasVoted || isEnded ? 'default' : 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onClick={() => handleVote(opt.id)}
                  disabled={hasVoted || isEnded || voteMutation.isLoading}>

                  {/* Progress bar background */}
                  {showBar && (
                    <div style={{
                      position: 'absolute', left: 0, top: 0, bottom: 0,
                      width: `${pct}%`,
                      background: isMyVote ? 'rgba(99,102,241,0.12)' : 'rgba(0,0,0,0.04)',
                      transition: 'width 0.4s ease',
                    }} />
                  )}

                  <div className="d-flex justify-content-between align-items-center position-relative">
                    <div className="d-flex align-items-center gap-2" style={{ fontSize: '0.875rem' }}>
                      {isMyVote && <CheckCircle size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />}
                      <span style={{ fontWeight: isMyVote ? 600 : 400 }}>{opt.option_text}</span>
                    </div>
                    {showBar && (
                      <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--gray-500)', flexShrink: 0 }}>
                        {pct}% ({opt.vote_count})
                      </span>
                    )}
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 8 }}>
          {totalVotes} total vote{totalVotes !== 1 ? 's' : ''}
          {!hasVoted && !isEnded && <span style={{ color: 'var(--primary)', marginLeft: 8 }}>· Select an option to vote</span>}
        </div>
      </div>
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const NoticeBoardPage = () => {
  const { hasPermission } = useAuth();
  const [tab,         setTab]         = useState('notices');
  const [showNotice,  setShowNotice]  = useState(false);
  const [showPoll,    setShowPoll]    = useState(false);
  const [priority,    setPriority]    = useState('');

  const { notices, pagination, isLoading: noticesLoading } = useNotices({ priority: priority || undefined });
  const { polls,   isLoading: pollsLoading }               = usePolls();
  const deleteNoticeMutation = useDeleteNotice();

  const canManage = hasPermission('manage-complaints') || hasPermission('manage-tenants');

  const urgentCount = notices.filter(n => n.priority === 'urgent').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Bell size={22} style={{ marginRight: 8, color: 'var(--primary)' }} />
            Notice Board
          </h1>
          <p className="page-subtitle">Manage community notices and polls</p>
        </div>
        {canManage && (
          <div className="d-flex gap-2">
            {tab === 'notices' && (
              <button className="btn btn-primary" onClick={() => setShowNotice(true)}>
                <Plus size={15} /> Post Notice
              </button>
            )}
            {tab === 'polls' && (
              <button className="btn btn-primary" onClick={() => setShowPoll(true)}>
                <Plus size={15} /> Create Poll
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="d-flex gap-2 mb-4 align-items-center">
        {[
          { key: 'notices', label: 'Notices', icon: Bell },
          { key: 'polls',   label: 'Polls',   icon: BarChart2 },
        ].map(t => (
          <button key={t.key}
            className={`btn btn-sm ${tab === t.key ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setTab(t.key)}>
            <t.icon size={14} style={{ marginRight: 4 }} />
            {t.label}
            {t.key === 'notices' && urgentCount > 0 && (
              <span className="badge bg-danger ms-1" style={{ fontSize: '0.65rem' }}>{urgentCount}</span>
            )}
          </button>
        ))}

        {tab === 'notices' && (
          <select className="form-select form-select-sm ms-auto" style={{ maxWidth: 150 }}
            value={priority} onChange={e => setPriority(e.target.value)}>
            <option value="">All Notices</option>
            <option value="urgent">Urgent</option>
            <option value="normal">Normal</option>
          </select>
        )}
      </div>

      {/* ── Notices Tab ── */}
      {tab === 'notices' && (
        <>
          {noticesLoading ? <LoadingSpinner /> : notices.length === 0 ? (
            <div className="empty-state py-5">
              <div className="empty-state-icon"><Bell size={24} /></div>
              <div className="empty-state-title">No notices found</div>
              <div className="empty-state-text">
                {canManage ? 'Click "Post Notice" to publish one.' : 'No notices at this time.'}
              </div>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {notices.map(n => (
                <div key={n.id} className={`card ${n.priority === 'urgent' ? 'border-danger' : ''}`}>
                  <div className="card-body">
                    <div className="d-flex align-items-start justify-content-between gap-2">
                      <div style={{ flex: 1 }}>
                        <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                          {n.priority === 'urgent' && (
                            <span className="badge bg-danger d-flex align-items-center gap-1" style={{ fontSize: '0.72rem' }}>
                              <AlertTriangle size={10} /> Urgent
                            </span>
                          )}
                          <h6 style={{ fontWeight: 700, margin: 0, fontSize: '0.95rem' }}>{n.title}</h6>
                        </div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', margin: '0.5rem 0', lineHeight: 1.6 }}>
                          {n.body}
                        </p>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>
                          {n.created_by_name} · {formatDate(n.created_at)}
                          {n.expires_at && ` · Expires: ${formatDate(n.expires_at)}`}
                        </div>
                      </div>
                      {canManage && (
                        <button className="btn btn-sm btn-outline-danger flex-shrink-0"
                          onClick={() => { if (window.confirm('Delete this notice?')) deleteNoticeMutation.mutate(n.id); }}>
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {pagination && pagination.total > 0 && (
            <div className="mt-3 text-center" style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>
              Total {pagination.total} notice{pagination.total !== 1 ? 's' : ''} · Page {pagination.current_page}/{pagination.last_page}
            </div>
          )}
        </>
      )}

      {/* ── Polls Tab ── */}
      {tab === 'polls' && (
        <>
          {pollsLoading ? <LoadingSpinner /> : polls.length === 0 ? (
            <div className="empty-state py-5">
              <div className="empty-state-icon"><BarChart2 size={24} /></div>
              <div className="empty-state-title">No polls found</div>
              <div className="empty-state-text">
                {canManage ? 'Click "Create Poll" to add one.' : 'No polls at this time.'}
              </div>
            </div>
          ) : (
            <div className="row g-3">
              {polls.map(poll => (
                <div key={poll.id} className="col-md-6">
                  <PollCard poll={poll} canManage={canManage} />
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <NoticeFormModal show={showNotice} onHide={() => setShowNotice(false)} />
      <PollFormModal   show={showPoll}   onHide={() => setShowPoll(false)} />
    </div>
  );
};

export default NoticeBoardPage;
