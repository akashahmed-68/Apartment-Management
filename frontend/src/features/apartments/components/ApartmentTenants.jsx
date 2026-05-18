import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { UserPlus, Trash2, Mail, Phone, Plus } from 'lucide-react';
import { Form, Button, Row, Col } from 'react-bootstrap';
import { apartmentService } from '../services/apartmentAPI';
import LoadingSpinner from '@/shared/components/DataDisplay/LoadingSpinner';
import { formatDate } from '@/shared/utils/formatters';
import { useAuth } from '@/context/AuthContext';

const ApartmentTenants = ({ apartment }) => {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', lease_start: '' });

  const { data, isLoading } = useQuery(
    ['apartment-tenants', apartment.id],
    () => apartmentService.getApartmentTenants(apartment.id),
    { enabled: !!apartment.id }
  );

  const removeMutation = useMutation(
    (userId) => apartmentService.removeTenant(apartment.id, userId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['apartment-tenants', apartment.id]);
        queryClient.invalidateQueries(['apartments']);
        toast.success('Tenant removed from apartment');
      },
      onError: () => toast.error('Failed to remove tenant'),
    }
  );

  const assignMutation = useMutation(
    (data) => apartmentService.assignTenant(apartment.id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['apartment-tenants', apartment.id]);
        queryClient.invalidateQueries(['apartments']);
        toast.success('Tenant assigned to apartment');
        setShowForm(false);
        setForm({ name: '', email: '', phone: '', lease_start: '' });
      },
      onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed to assign tenant'),
    }
  );

  const tenants = data?.data?.data || [];

  const handleAssign = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    assignMutation.mutate(form);
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>Apartment {apartment.number}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
            {apartment.building_name || apartment.building?.name || ''} · Floor {apartment.floor}
          </div>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className={`badge badge-status-${apartment.status}`}>
            {apartment.status ? apartment.status.charAt(0).toUpperCase() + apartment.status.slice(1) : 'Unknown'}
          </span>
          {hasPermission('manage-tenants') && (
            <button className="btn btn-sm btn-primary" onClick={() => setShowForm(v => !v)}>
              <Plus size={13} /> Add Tenant
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <Form onSubmit={handleAssign} className="mb-3 p-3" style={{ background: 'var(--gray-50)', borderRadius: 8, border: '1px solid var(--gray-100)' }}>
          <Row className="g-2">
            <Col md={6}>
              <Form.Control size="sm" placeholder="Full Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </Col>
            <Col md={6}>
              <Form.Control size="sm" type="email" placeholder="Email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </Col>
            <Col md={6}>
              <Form.Control size="sm" placeholder="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            </Col>
            <Col md={6}>
              <Form.Control size="sm" type="date" placeholder="Move-in Date" value={form.lease_start} onChange={e => setForm(f => ({ ...f, lease_start: e.target.value }))} />
            </Col>
          </Row>
          <div className="d-flex justify-content-end gap-2 mt-2">
            <Button size="sm" variant="secondary" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button size="sm" variant="primary" type="submit" disabled={assignMutation.isLoading}>
              {assignMutation.isLoading ? 'Assigning...' : 'Assign Tenant'}
            </Button>
          </div>
        </Form>
      )}

      {tenants.length === 0 ? (
        <div className="empty-state" style={{ padding: '2rem 0' }}>
          <div className="empty-state-icon"><UserPlus size={22} /></div>
          <div className="empty-state-title">No tenants assigned</div>
          <div className="empty-state-text">This apartment is currently vacant</div>
        </div>
      ) : (
        <div>
          {tenants.map(tenant => (
            <div key={tenant.id} className="d-flex align-items-center justify-content-between p-3 mb-2"
              style={{ background: 'var(--gray-50)', borderRadius: 8, border: '1px solid var(--gray-100)' }}>
              <div className="d-flex align-items-center gap-3">
                <div className="avatar avatar-md">{tenant.name.charAt(0)}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{tenant.name}</div>
                  <div className="d-flex align-items-center gap-2" style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>
                    <Mail size={11} /> {tenant.email}
                  </div>
                  {tenant.phone && (
                    <div className="d-flex align-items-center gap-2" style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>
                      <Phone size={11} /> {tenant.phone}
                    </div>
                  )}
                  {tenant.lease_start && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 2 }}>
                      Move-in: {formatDate(tenant.lease_start)}
                    </div>
                  )}
                </div>
              </div>
              {hasPermission('manage-tenants') && (
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => window.confirm(`Remove ${tenant.name}?`) && removeMutation.mutate(tenant.id)}
                  disabled={removeMutation.isLoading}
                  title="Remove tenant"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ApartmentTenants;
