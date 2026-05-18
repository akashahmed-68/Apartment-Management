import React, { useState, useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import { Plus, Mail, Phone, Search, MoreVertical, Edit, Trash2, Eye, ToggleLeft, ToggleRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTenants, useDeleteTenant, useToggleTenantStatus } from '@/features/tenants/hooks/useTenants';
import TenantForm from '@/features/tenants/components/TenantForm';
import LoadingSpinner from '@/shared/components/DataDisplay/LoadingSpinner';
import { formatDate, formatCurrency } from '@/shared/utils/formatters';
import { thStyle, tdStyle, AptBadge, PortalDropdown, DropdownItem, DropdownDivider } from '@/shared/components/DataDisplay/TableStyles';

function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

const ActionMenu = ({ tenant, onView, onEdit, onDelete, onToggle, canManage }) => {
  const isActive = tenant.is_active === 1 || tenant.is_active === true;
  return (
    <PortalDropdown
      trigger={(toggle) => (
        <button className="btn btn-sm btn-outline-secondary btn-icon" onClick={toggle}>
          <MoreVertical size={14} />
        </button>
      )}
    >
      <DropdownItem icon={Eye}   label="View Details" onClick={() => onView(tenant)} />
      {canManage && <DropdownItem icon={Edit} label="Edit" onClick={() => onEdit(tenant)} />}
      {canManage && (
        <DropdownItem
          icon={isActive ? ToggleLeft : ToggleRight}
          label={isActive ? 'Mark Inactive' : 'Mark Active'}
          onClick={() => onToggle(tenant)}
        />
      )}
      {canManage && (
        <>
          <DropdownDivider />
          <DropdownItem icon={Trash2} label="Remove" onClick={() => onDelete(tenant)} danger />
        </>
      )}
    </PortalDropdown>
  );
};
const getStatus = (t) => {
  if (t.status) return t.status;
  return (t.is_active === 1 || t.is_active === true) ? 'active' : 'inactive';
};
const statusClass = { active: 'badge-status-active', pending: 'badge-status-pending', inactive: 'badge-status-inactive' };

const TenantsPage = () => {
  const { hasPermission } = useAuth();
  const [search, setSearch] = useState('');
  const [isActiveFilter, setIsActiveFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);

  const debouncedSearch = useDebounce(search, 400);

  // Always fetch — show all tenants, filter by search/status when provided
  const { tenants, isLoading } = useTenants({
    search: debouncedSearch || undefined,
    is_active: isActiveFilter !== '' ? isActiveFilter : undefined,
    per_page: 50,
  });
  const isSearching = search !== debouncedSearch;
  const deleteMutation = useDeleteTenant();
  const toggleMutation = useToggleTenantStatus();

  const handleEdit = (tenant) => { setSelectedTenant(tenant); setShowModal(true); };
  const handleView = (tenant) => { setSelectedTenant(tenant); setShowViewModal(true); };
  const handleAdd = () => { setSelectedTenant(null); setShowModal(true); };
  const handleClose = () => { setShowModal(false); setShowViewModal(false); setSelectedTenant(null); };

  const handleDelete = async (tenant) => {
    if (window.confirm(`Remove ${tenant.name} from the system?`)) {
      await deleteMutation.mutateAsync(tenant.id);
    }
  };

  const handleToggle = (tenant) => {
    const isActive = tenant.is_active === 1 || tenant.is_active === true;
    const msg = isActive
      ? `Mark ${tenant.name} as inactive?`
      : `Activate ${tenant.name}?`;
    if (window.confirm(msg)) toggleMutation.mutate(tenant.id);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tenants</h1>
          <p className="page-subtitle">Manage tenant information and lease agreements</p>
        </div>
        {hasPermission('manage-tenants') && (
          <button className="btn btn-primary" onClick={handleAdd}>
            <Plus size={15} /> Add Tenant
          </button>
        )}
      </div>

      {/* Stats row */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Tenants', value: tenants.length, color: 'var(--primary)' },
          { label: 'Active', value: tenants.filter(t => getStatus(t) === 'active').length, color: 'var(--success)' },
          { label: 'Inactive', value: tenants.filter(t => getStatus(t) === 'inactive').length, color: 'var(--warning)' },
        ].map(s => (
          <div key={s.label} className="col-4 col-md-2">
            <div className="card text-center" style={{ padding: '0.875rem' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header d-flex align-items-center justify-content-between gap-3">
          <h5 className="card-header-title mb-0">All Tenants</h5>
          <div className="d-flex gap-2 align-items-center">
            <select
              className="form-select form-select-sm"
              style={{ width: 140 }}
              value={isActiveFilter}
              onChange={e => setIsActiveFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
            <div className="position-relative" style={{ width: 260 }}>
              <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', pointerEvents: 'none' }} />
              <input
                type="text"
                className="form-control"
                placeholder="Search tenants..."
                style={{ paddingLeft: '2.25rem', paddingRight: '2.25rem', fontSize: '0.8rem' }}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {isSearching && (
                <span className="spinner-border spinner-border-sm" style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', width: 13, height: 13, borderWidth: 2, color: 'var(--primary)' }} />
              )}
              {search && !isSearching && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--gray-400)', cursor: 'pointer', fontSize: '1rem', lineHeight: 1, padding: 0 }}
                >×</button>
              )}
            </div>
          </div>
        </div>
        <div className="card-body p-0">
          {isLoading ? (
            <LoadingSpinner />
          ) : tenants.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Search size={24} /></div>
              <div className="empty-state-title">
                {search || isActiveFilter ? 'No tenants found' : 'No tenants yet'}
              </div>
              <div className="empty-state-text">
                {search ? `No results for "${search}"` : 'Add your first tenant to get started'}
              </div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table mb-0" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
                <thead>
                  <tr style={{ background: 'var(--gray-50)' }}>
                    <th style={{ padding: '0.75rem 1.25rem', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--gray-400)', borderBottom: '1px solid var(--gray-100)', whiteSpace: 'nowrap' }}>Tenant</th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--gray-400)', borderBottom: '1px solid var(--gray-100)' }}>Contact</th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--gray-400)', borderBottom: '1px solid var(--gray-100)' }}>Apartment</th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--gray-400)', borderBottom: '1px solid var(--gray-100)' }}>Move-in</th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--gray-400)', borderBottom: '1px solid var(--gray-100)' }}>Monthly Rent</th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--gray-400)', borderBottom: '1px solid var(--gray-100)' }}>Status</th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--gray-400)', borderBottom: '1px solid var(--gray-100)', width: 60, textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tenants.map((tenant, idx) => {
                    const inactive = tenant.is_active === 0 || tenant.is_active === false;
                    const initials = tenant.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
                    const avatarColors = ['#6366f1','#0ea5e9','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899'];
                    const avatarBg = avatarColors[tenant.id % avatarColors.length];
                    return (
                      <tr
                        key={tenant.id}
                        style={{
                          opacity: inactive ? 0.55 : 1,
                          transition: 'background 0.15s',
                          borderBottom: idx < tenants.length - 1 ? '1px solid var(--gray-100)' : 'none',
                          cursor: 'default',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                        onMouseLeave={e => e.currentTarget.style.background = ''}
                      >
                        {/* Tenant */}
                        <td style={{ padding: '1rem 1.25rem', verticalAlign: 'middle' }}>
                          <div className="d-flex align-items-center gap-3">
                            <div style={{
                              width: 38, height: 38, borderRadius: '50%',
                              background: avatarBg, color: '#fff',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '0.8rem', fontWeight: 700, flexShrink: 0, letterSpacing: '0.03em',
                            }}>{initials}</div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-800)', lineHeight: 1.3 }}>{tenant.name}</div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)', marginTop: 2 }}>ID #{tenant.id}</div>
                            </div>
                          </div>
                        </td>

                        {/* Contact */}
                        <td style={{ padding: '1rem', verticalAlign: 'middle' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--gray-600)', marginBottom: 4 }}>
                            <Mail size={11} style={{ color: 'var(--gray-400)', flexShrink: 0 }} />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>{tenant.email}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--gray-600)' }}>
                            <Phone size={11} style={{ color: 'var(--gray-400)', flexShrink: 0 }} />
                            <span>{tenant.phone || <span style={{ color: 'var(--gray-300)' }}>—</span>}</span>
                          </div>
                        </td>

                        {/* Apartment */}
                        <td style={{ padding: '1rem', verticalAlign: 'middle' }}>
                          {tenant.apartment_number && typeof tenant.apartment_number === 'string' ? (
                            <div>
                              <span style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4,
                                background: 'var(--primary-bg)', color: 'var(--primary)',
                                padding: '0.25em 0.65em', borderRadius: 20,
                                fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.02em',
                              }}>
                                Apt {tenant.apartment_number}
                              </span>
                              {tenant.building_name && typeof tenant.building_name === 'string' && (
                                <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', marginTop: 3 }}>{tenant.building_name}</div>
                              )}
                            </div>
                          ) : (
                            <span style={{ color: 'var(--gray-300)', fontSize: '0.85rem' }}>—</span>
                          )}
                        </td>

                        {/* Move-in */}
                        <td style={{ padding: '1rem', verticalAlign: 'middle' }}>
                          {tenant.lease_start && typeof tenant.lease_start === 'string' ? (
                            <div>
                              <div style={{ fontSize: '0.825rem', fontWeight: 500, color: 'var(--gray-700)' }}>
                                {formatDate(tenant.lease_start)}
                              </div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', marginTop: 2 }}>Move-in date</div>
                            </div>
                          ) : (
                            <span style={{ color: 'var(--gray-300)', fontSize: '0.85rem' }}>—</span>
                          )}
                        </td>

                        {/* Monthly Rent */}
                        <td style={{ padding: '1rem', verticalAlign: 'middle' }}>
                          {tenant.lease_rent != null && tenant.lease_rent !== '' ? (
                            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--gray-800)' }}>
                              {formatCurrency(tenant.lease_rent)}
                            </div>
                          ) : (
                            <span style={{ color: 'var(--gray-300)', fontSize: '0.85rem' }}>—</span>
                          )}
                        </td>

                        {/* Status */}
                        <td style={{ padding: '1rem', verticalAlign: 'middle' }}>
                          <span className={`badge ${statusClass[getStatus(tenant)] || 'badge-status-pending'}`}>
                            {getStatus(tenant).charAt(0).toUpperCase() + getStatus(tenant).slice(1)}
                          </span>
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '1rem', verticalAlign: 'middle', textAlign: 'center' }}>
                          <ActionMenu
                            tenant={tenant}
                            onView={handleView}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onToggle={handleToggle}
                            canManage={hasPermission('manage-tenants')}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal show={showModal} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{selectedTenant ? 'Edit Tenant' : 'Add New Tenant'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <TenantForm tenant={selectedTenant} onSuccess={handleClose} />
        </Modal.Body>
      </Modal>

      {/* View Details Modal */}
      <Modal show={showViewModal} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Tenant Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTenant && (
            <div>
              <div className="d-flex align-items-center gap-3 mb-4">
                <div className="avatar" style={{ width: 56, height: 56, fontSize: '1.5rem' }}>
                  {selectedTenant.name.charAt(0)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{selectedTenant.name}</div>
                  <span className={`badge ${statusClass[getStatus(selectedTenant)] || 'badge-status-pending'}`}>
                    {getStatus(selectedTenant)}
                  </span>
                </div>
              </div>
              {[
                { label: 'Email', value: selectedTenant.email },
                { label: 'Phone', value: selectedTenant.phone || '—' },
                { label: 'Apartment', value: `Apt ${selectedTenant.apartment_number || selectedTenant.apartment || selectedTenant.apartment_id}` },
                { label: 'Move-in Date', value: formatDate(selectedTenant.lease_start) },
                { label: 'Monthly Rent', value: selectedTenant.lease_rent ? formatCurrency(selectedTenant.lease_rent) : '—' },
              ].map(row => (
                <div key={row.label} className="d-flex justify-content-between py-2" style={{ borderBottom: '1px solid var(--gray-100)', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--gray-500)' }}>{row.label}</span>
                  <span style={{ fontWeight: 500 }}>{row.value}</span>
                </div>
              ))}
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default TenantsPage;
