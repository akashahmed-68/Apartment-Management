import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Form, Button, Row, Col, Alert } from 'react-bootstrap';
import { useCreateComplaint } from '../hooks/useComplaints';
import { complaintSchema } from '@/shared/utils/validation';
import { useApartments } from '@/features/apartments/hooks/useApartments';

const ComplaintForm = ({ onSuccess }) => {
  const createMutation = useCreateComplaint();
  const { apartments } = useApartments({ per_page: 100 });

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(complaintSchema),
    defaultValues: { priority: 'medium' },
  });

  const onSubmit = async (data) => {
    try {
      await createMutation.mutateAsync(data);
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

      <Row>
        <Col md={8}>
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
                  Apt {apt.number} — {apt.building_name || apt.building?.name || 'Building'}
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errors.apartment_id?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group className="mb-3">
            <Form.Label>Priority *</Form.Label>
            <Form.Select
              {...register('priority')}
              isInvalid={!!errors.priority}
              disabled={isSubmitting}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errors.priority?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-3">
        <Form.Label>Title *</Form.Label>
        <Form.Control
          type="text"
          placeholder="Brief description of the issue"
          {...register('title')}
          isInvalid={!!errors.title}
          disabled={isSubmitting}
        />
        <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-4">
        <Form.Label>Description *</Form.Label>
        <Form.Control
          as="textarea"
          rows={4}
          placeholder="Provide detailed information about the issue..."
          {...register('description')}
          isInvalid={!!errors.description}
          disabled={isSubmitting}
        />
        <Form.Control.Feedback type="invalid">{errors.description?.message}</Form.Control.Feedback>
      </Form.Group>

      <div className="d-flex justify-content-end gap-2">
        <Button variant="secondary" onClick={onSuccess} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
        </Button>
      </div>
    </Form>
  );
};

export default ComplaintForm;
