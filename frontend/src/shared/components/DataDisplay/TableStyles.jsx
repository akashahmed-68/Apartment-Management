/**
 * Shared table styling helpers
 * - THead: styled header row
 * - ActionMenu: fixed dropdown that renders in a portal to avoid overflow clipping
 */
import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';

/* ── Th helper ─────────────────────────────────────────────────────────────── */
export const thStyle = {
  padding: '0.7rem 1rem',
  fontSize: '0.68rem',
  fontWeight: 700,
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
  color: 'var(--gray-400)',
  background: 'var(--gray-50)',
  borderBottom: '1px solid var(--gray-100)',
  whiteSpace: 'nowrap',
};

export const tdStyle = {
  padding: '0.875rem 1rem',
  verticalAlign: 'middle',
  borderBottom: '1px solid var(--gray-100)',
};

/* ── Apt pill ──────────────────────────────────────────────────────────────── */
export const AptBadge = ({ number, sub }) => (
  <div>
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      background: 'var(--primary-bg)', color: 'var(--primary)',
      padding: '0.22em 0.65em', borderRadius: 20,
      fontSize: '0.78rem', fontWeight: 700,
    }}>
      Apt {number}
    </span>
    {sub && <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', marginTop: 2 }}>{sub}</div>}
  </div>
);

/* ── Portal-based dropdown (avoids overflow:hidden clipping) ───────────────── */
export const PortalDropdown = ({ trigger, children, align = 'right' }) => {
  const [open, setOpen] = useState(false);
  const [pos,  setPos]  = useState({ top: 0, left: 0 });
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const toggle = () => {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setPos({
        top:  rect.bottom + window.scrollY + 4,
        left: align === 'right'
          ? rect.right  + window.scrollX
          : rect.left   + window.scrollX,
      });
    }
    setOpen(v => !v);
  };

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target) &&
        btnRef.current  && !btnRef.current.contains(e.target)
      ) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const menu = open ? ReactDOM.createPortal(
    <ul
      ref={menuRef}
      className="dropdown-menu show"
      style={{
        position: 'absolute',
        top:  pos.top,
        left: align === 'right' ? pos.left - 180 : pos.left,
        zIndex: 9999,
        minWidth: 180,
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        border: '1px solid var(--gray-100)',
        borderRadius: 10,
        padding: '0.35rem 0',
      }}
    >
      {React.Children.map(children, child =>
        child ? React.cloneElement(child, { onClick: (e) => { child.props.onClick?.(e); setOpen(false); } }) : null
      )}
    </ul>,
    document.body
  ) : null;

  return (
    <>
      <span ref={btnRef}>{trigger(toggle)}</span>
      {menu}
    </>
  );
};

/* ── Standard action menu ──────────────────────────────────────────────────── */
export const DropdownItem = ({ icon: Icon, label, onClick, danger = false, disabled = false }) => (
  <li>
    <button
      className="dropdown-item"
      onClick={onClick}
      disabled={disabled}
      style={{ fontSize: '0.825rem', color: danger ? 'var(--danger)' : undefined, display: 'flex', alignItems: 'center', gap: 8 }}
    >
      {Icon && <Icon size={13} />}
      {label}
    </button>
  </li>
);

export const DropdownDivider = () => <li><hr className="dropdown-divider my-1" /></li>;
