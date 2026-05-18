import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Form, Button, Row, Col, Alert, Badge } from 'react-bootstrap';
import { useCreatePayment } from '../hooks/usePayments';
import { paymentSchema } from '@/shared/utils/validation';
import { useApartments } from '@/features/apartments/hooks/useApartments';
import { AlertCircle, Calendar, DollarSign } from 'lucide-react';

const PaymentForm = ({ onSuccess }) => {
  const createMutation = useCreatePayment();
  const { apartments } = useApartments({ per_page: 100 });
  const [selectedApartment, setSelectedApartment] = useState(null);
  const [dueMonths, setDueMonths] = useState(1);

  const today = new Date().toISOString().split('T')[0];

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(paymentSchema),
    defaultValues: {
      payment_method: 'cash',
      payment_date: today,
    },
  });

  const paymentMethod = watch('payment_method');
  const apartmentId = watch('apartment_id');

  // Update selected apartment when apartment_id changes
  useEffect(() => {
    if (apartmentId) {
      const apt = apartments.find(a => a.id === parseInt(apartmentId));
      setSelectedApartment(apt);
    } else {
      setSelectedApartment(null);
    }
  }, [apartmentId, apartments]);

  // Calculate amount based on due months
  useEffect(() => {
    if (selectedApartment && dueMonths > 0) {
      const monthlyRent = parseFloat(selectedApartment.rent_amount) || 0;
      const totalAmount = monthlyRent * dueMonths;
      setValue('amount', totalAmount);
    }
  }, [dueMonths, selectedApartment, setValue]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        months_paid: dueMonths,
      };
      await createMutation.mutateAsync(payload);
      onSuccess();
    } catch {}
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      {createMutation.error && (
        <Alert variant="danger">
          {createMutation.error.response?.data?.error?.message || 'An error occurred'}
        </Alert>
      )}

      <Form.Group className="mb-3">
        <Form.Label>Apartment *</Form.Label>
        <Form.Select
          {...register('apartment_id')}
          isInvalid={!!errors.apartment_id}
          disabled={isSubmitting}
        >
          <option value="">Select apartment</option>
          {apartments.map((apt) => (
            <option key={apt.id} value={apt.id}>
              Apt {apt.number} — {apt.building_name || apt.building?.name || 'Building'} (Rent: ৳{apt.rent_amount || 0}/month)
            </option>
          ))}
        </Form.Select>
        <Form.Control.Feedback type="invalid">{errors.apartment_id?.message}</Form.Control.Feedback>
      </Form.Group>

      {selectedApartment && (
        <div className="alert alert-info" style={{ background: 'var(--info-bg)', border: '1px solid var(--info-200)', borderRadius: 8, padding: '1rem', marginBottom: '1rem' }}>
          <div className="d-flex align-items-start gap-2">
            <AlertCircle size={18} style={{ color: 'var(--info)', marginTop: 2, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--info)', marginBottom: 4 }}>
                Payment for Apartment {selectedApartment.number}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--gray-600)' }}>
                <div className="d-flex justify-content-between mb-1">
                  <span>Monthly Rent:</span>
                  <span className="fw-bold">৳{(selectedApartment.rent_amount || 0).toLocaleString()}</span>
                </div>
                {selectedApartment.resident_name && (
                  <div className="d-flex justify-content-between">
                    <span>Tenant:</span>
                    <span className="fw-bold">{selectedApartment.resident_name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedApartment && (
        <div style={{ background: 'var(--gray-50)', border: '1px solid var(--gray-200)', borderRadius: 8, padding: '1rem', marginBottom: '1rem' }}>
          <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calendar size={16} style={{ color: 'var(--primary)' }} />
            Payment Period
          </div>
          <Row>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Number of Months *</Form.Label>
                <Form.Control
                  type="number"
                  min="1"
                  max="12"
                  step="1"
                  value={dueMonths}
                  onChange={(e) => setDueMonths(Math.max(1, parseInt(e.target.value) || 1))}
                  disabled={isSubmitting}
                />
                <Form.Text className="text-muted">
                  How many months rent is this payment for?
                </Form.Text>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Total Amount</Form.Label>
                <div style={{ 
                  background: 'white', 
                  border: '2px solid var(--primary)', 
                  borderRadius: 6, 
                  padding: '0.5rem 0.75rem',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: 'var(--primary)',
                  textAlign: 'center'
                }}>
                  ৳{((selectedApartment.rent_amount || 0) * dueMonths).toLocaleString()}
                </div>
                <Form.Text className="text-muted">
                  {dueMonths} month{dueMonths > 1 ? 's' : ''} × ৳{(selectedApartment.rent_amount || 0).toLocaleString()}
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>
          
          {dueMonths > 1 && (
            <div className="mt-2" style={{ fontSize: '0.8rem', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <DollarSign size={14} />
              <span>This payment covers {dueMonths} months of rent</span>
            </div>
          )}
        </div>
      )}

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Amount *</Form.Label>
            <div className="input-group">
              <span className="input-group-text">৳</span>
              <Form.Control
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                {...register('amount', { valueAsNumber: true })}
                isInvalid={!!errors.amount}
                disabled={isSubmitting}
              />
            </div>
            <Form.Control.Feedback type="invalid">{errors.amount?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Payment Method *</Form.Label>
            <Form.Select
              {...register('payment_method')}
              isInvalid={!!errors.payment_method}
              disabled={isSubmitting}
            >
              <option value="bkash">bKash</option>
              <option value="nagad">Nagad</option>
              <option value="rocket">Rocket</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errors.payment_method?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Payment Date *</Form.Label>
            <Form.Control
              type="date"
              {...register('payment_date')}
              isInvalid={!!errors.payment_date}
              disabled={isSubmitting}
            />
            <Form.Control.Feedback type="invalid">{errors.payment_date?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-4">
        <Form.Label>Notes</Form.Label>
        <Form.Control
          as="textarea"
          rows={2}
          placeholder="Optional notes about this payment..."
          {...register('notes')}
          isInvalid={!!errors.notes}
          disabled={isSubmitting}
        />
        <Form.Control.Feedback type="invalid">{errors.notes?.message}</Form.Control.Feedback>
      </Form.Group>

      {paymentMethod !== 'cash' && (
        <Row>
          <Col md={6}>
            <Form.Group className="mb-4">
              <Form.Label>Transaction ID</Form.Label>
              <Form.Control
                type="text"
                placeholder="bKash/Nagad/Bank ref..."
                {...register('transaction_id')}
                disabled={isSubmitting}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-4">
              <Form.Label>Late Fee (৳)</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                {...register('late_fee', { valueAsNumber: true })}
                disabled={isSubmitting}
              />
            </Form.Group>
          </Col>
        </Row>
      )}

      {paymentMethod === 'cash' && (
        <Row>
          <Col md={12}>
            <Form.Group className="mb-4">
              <Form.Label>Late Fee (৳)</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                {...register('late_fee', { valueAsNumber: true })}
                disabled={isSubmitting}
              />
            </Form.Group>
          </Col>
        </Row>
      )}

      <div className="d-flex justify-content-end gap-2">
        <Button variant="secondary" onClick={onSuccess} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Recording...' : 'Record Payment'}
        </Button>
      </div>
    </Form>
  );
};

export default PaymentForm;
