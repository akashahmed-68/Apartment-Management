import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Form, Button, Row, Col, Alert } from 'react-bootstrap';
import { useCreateTenant, useUpdateTenant } from '../hooks/useTenants';
import { tenantSchema } from '@/shared/utils/validation';
import { useApartments } from '@/features/apartments/hooks/useApartments';
import { apiClient } from '@/shared/utils/api';
import { useQuery } from 'react-query';
import { Info, CalendarCheck } from 'lucide-react';

const useLeasePolicySettings = () => {
  const { data } = useQuery(
    ['lease-policy'],
    () => apiClient.get('/settings/lease-policy'),
    { staleTime: 5 * 60 * 1000, retry: false }
  );
  return data?.data?.data?.min_stay_months ?? 3;
};

// Add N months to a date string, return formatted date string
const addMonths = (dateStr, months) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const TenantForm = ({ tenant, onSuccess }) => {
  const isEditing = !!tenant;
  const createMutation = useCreateTenant();
  const updateMutation = useUpdateTenant();
  const minStayMonths = useLeasePolicySettings();

  // Fetch all apartments when adding new tenant, not just available ones
  // This allows seeing all apartments even if status is not set correctly
  const { apartments, isLoading: apartmentsLoading } = useApartments({ per_page: 100 });

  const { register, handleSubmit, control, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(tenantSchema),
    defaultValues: tenant ? {
      name: tenant.name,
      email: tenant.email,
      phone: tenant.phone || '',
      apartment_id: tenant.apartment_id,
      lease_start: tenant.lease_start?.split('T')[0] || tenant.lease_start || '',
      rent_amount: tenant.lease_rent || '',
    } : {},
  });

  const leaseStart = useWatch({ control, name: 'lease_start' });
  const apartmentId = useWatch({ control, name: 'apartment_id' });

  // Auto-fill rent from selected apartment
  useEffect(() => {
    if (apartmentId && !isEditing) {
      const apt = apartments.find(a => String(a.id) === String(apartmentId));
      if (apt?.rent_amount) setValue('rent_amount', apt.rent_amount);
    }
  }, [apartmentId, apartments, isEditing, setValue]);

  const earliestMoveOut = addMonths(leaseStart, minStayMonths);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        apartment_id: data.apartment_id ? parseInt(data.apartment_id, 10) : undefined,
        phone: data.phone || null,
        rent_amount: (data.rent_amount !== undefined && data.rent_amount !== null && !isNaN(data.rent_amount))
          ? Number(data.rent_amount)
          : undefined,
      };
      if (isEditing) {
        await updateMutation.mutateAsync({ id: tenant.id, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onSuccess();
    } catch (err) {
      // Error is displayed via mutation.error in the Alert component above
      console.error('Failed to save tenant:', err);
    }
  };

  const mutation = isEditing ? updateMutation : createMutation;

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      {mutation.error && (
        <Alert variant="danger">
          {mutation.error.response?.data?.error?.message || 'An error occurred'}
        </Alert>
      )}

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Full Name *</Form.Label>
            <Form.Control
              type="text"
              placeholder="Md. Rahim Uddin"
              {...register('name')}
              isInvalid={!!errors.name}
              disabled={isSubmitting}
            />
            <Form.Control.Feedback type="invalid">{errors.name?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Email Address *</Form.Label>
            <Form.Control
              type="email"
              placeholder="tenant@example.com"
              {...register('email')}
              isInvalid={!!errors.email}
              disabled={isSubmitting}
            />
            <Form.Control.Feedback type="invalid">{errors.email?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Phone Number</Form.Label>
            <Form.Control
              type="tel"
              placeholder="01XXXXXXXXX"
              {...register('phone')}
              isInvalid={!!errors.phone}
              disabled={isSubmitting}
            />
            <Form.Control.Feedback type="invalid">{errors.phone?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Assign Apartment</Form.Label>
            <Form.Select
              {...register('apartment_id')}
              isInvalid={!!errors.apartment_id}
              disabled={isSubmitting || apartmentsLoading}
            >
              <option value="">{apartmentsLoading ? 'Loading apartments...' : 'Select apartment'}</option>
              {apartments.length === 0 && !apartmentsLoading ? (
                <option value="" disabled>No apartments found - Please create one first</option>
              ) : (
                apartments.map((apt) => {
                  const building = apt.building_name || apt.building?.name || 'No Building';
                  const statusText = apt.status === 'occupied' 
                    ? ' [OCCUPIED]' 
                    : apt.status === 'maintenance' 
                    ? ' [MAINTENANCE]' 
                    : ' [Available]';
                  return (
                    <option key={apt.id} value={apt.id}>
                      Apt {apt.number} — {building}{statusText}
                    </option>
                  );
                })
              )}
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errors.apartment_id?.message}</Form.Control.Feedback>
            {apartments.length === 0 && (
              <Form.Text className="text-muted">
                Please create an apartment first before adding a tenant.
              </Form.Text>
            )}
            {apartments.length > 0 && (
              <Form.Text className="text-muted">
                💡 Showing all apartments. Available ones are marked [Available].
              </Form.Text>
            )}
          </Form.Group>
        </Col>
      </Row>

      {/* Move-in & Rent */}
      <div className="p-3 mb-3 rounded" style={{ background: 'var(--gray-50)', border: '1px solid var(--gray-100)' }}>
        <Row className="align-items-end">
          <Col md={5}>
            <Form.Group>
              <Form.Label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                Move-in Date *
              </Form.Label>
              <Form.Control
                type="date"
                {...register('lease_start')}
                isInvalid={!!errors.lease_start}
                disabled={isSubmitting}
              />
              <Form.Control.Feedback type="invalid">{errors.lease_start?.message}</Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group>
              <Form.Label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                Monthly Rent (৳)
              </Form.Label>
              <div className="input-group">
                <span className="input-group-text">৳</span>
                <Form.Control
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...register('rent_amount')}
                  isInvalid={!!errors.rent_amount}
                  disabled={isSubmitting}
                />
              </div>
              {errors.rent_amount && (
                <div className="invalid-feedback d-block">{errors.rent_amount?.message}</div>
              )}
            </Form.Group>
          </Col>

          {/* Earliest move-out info — read only */}
          <Col md={3}>
            <div style={{
              background: 'var(--primary-bg)',
              border: '1px solid var(--primary-200)',
              borderRadius: 8,
              padding: '0.5rem 0.75rem',
              fontSize: '0.78rem',
            }}>
              <div style={{ color: 'var(--gray-500)', marginBottom: 2 }}>
                <CalendarCheck size={11} className="me-1" />
                Earliest move-out
              </div>
              <div style={{ fontWeight: 600, color: 'var(--primary)' }}>
                {earliestMoveOut || '—'}
              </div>
              <div style={{ color: 'var(--gray-400)', fontSize: '0.7rem' }}>
                after {minStayMonths} month{minStayMonths !== 1 ? 's' : ''}
              </div>
            </div>
          </Col>
        </Row>

        <div className="mt-2" style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>
          <Info size={11} className="me-1" />
          The tenant can stay as long as needed after the minimum period. No end date is set.
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2">
        <Button variant="secondary" onClick={onSuccess} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting
            ? (isEditing ? 'Updating...' : 'Adding...')
            : (isEditing ? 'Update Tenant' : 'Add Tenant')}
        </Button>
      </div>
    </Form>
  );
};

export default TenantForm;
