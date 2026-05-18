import React, { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Form, Button, Row, Col, Alert } from 'react-bootstrap';
import { useQuery, useQueryClient } from 'react-query';
import { useCreateApartment, useUpdateApartment } from '../hooks/useApartments';
import { apartmentSchema } from '@/shared/utils/validation';
import { apiClient } from '@/shared/utils/api';
import { Plus, Building2, Check } from 'lucide-react';
import { toast } from 'react-toastify';

// ── Smart Building Combobox ───────────────────────────────────────────────────
const BuildingCombobox = ({ value, onChange, disabled }) => {
  const queryClient = useQueryClient();
  const { data } = useQuery(
    ['buildings'],
    () => apiClient.get('/buildings'),
    { staleTime: 30 * 1000 }
  );
  const buildings = data?.data?.data || [];

  const [inputVal, setInputVal] = useState('');
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const wrapRef = useRef(null);

  // Sync display name when editing (value is a building_id)
  useEffect(() => {
    if (value) {
      const found = buildings.find(b => b.id === Number(value));
      if (found) setInputVal(found.name);
    }
  }, [value, buildings]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = buildings.filter(b =>
    b.name.toLowerCase().includes(inputVal.toLowerCase())
  );

  const exactMatch = buildings.find(
    b => b.name.toLowerCase() === inputVal.toLowerCase()
  );

  const handleSelect = (building) => {
    setInputVal(building.name);
    onChange(building.id);
    setOpen(false);
  };

  const handleCreateNew = async () => {
    if (!inputVal.trim()) return;
    setCreating(true);
    try {
      const res = await apiClient.post('/buildings', { name: inputVal.trim() });
      const newBuilding = res.data?.data;
      if (!newBuilding?.id) throw new Error('Invalid response');
      queryClient.invalidateQueries(['buildings']);
      onChange(newBuilding.id);
      setInputVal(newBuilding.name);
      setOpen(false);
      toast.success(`Building "${newBuilding.name}" created`);
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to create building');
    } finally {
      setCreating(false);
    }
  };

  const handleClear = () => {
    setInputVal('');
    onChange(null);
  };

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        <Building2
          size={15}
          style={{
            position: 'absolute', left: '0.75rem', top: '50%',
            transform: 'translateY(-50%)', color: 'var(--gray-400)',
            pointerEvents: 'none', zIndex: 1,
          }}
        />
        <input
          type="text"
          className="form-control"
          style={{ paddingLeft: '2.25rem', paddingRight: value ? '2.25rem' : '0.75rem' }}
          placeholder="Type to search or create a building..."
          value={inputVal}
          disabled={disabled}
          onChange={e => {
            setInputVal(e.target.value);
            onChange(null); // clear selected id when typing
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          autoComplete="off"
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            style={{
              position: 'absolute', right: '0.6rem', top: '50%',
              transform: 'translateY(-50%)', background: 'none',
              border: 'none', color: 'var(--gray-400)', cursor: 'pointer',
              fontSize: '1rem', lineHeight: 1, padding: 0,
            }}
            title="Clear"
          >×</button>
        )}
      </div>

      {open && (inputVal.length > 0 || buildings.length > 0) && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 1050,
          background: '#fff', border: '1px solid var(--gray-200)',
          borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          maxHeight: 220, overflowY: 'auto', marginTop: 4,
        }}>
          {/* Existing matches */}
          {filtered.map(b => (
            <div
              key={b.id}
              onMouseDown={() => handleSelect(b)}
              style={{
                padding: '0.6rem 0.875rem',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                fontSize: '0.875rem',
                background: value === b.id ? 'var(--primary-bg)' : 'transparent',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
              onMouseLeave={e => e.currentTarget.style.background = value === b.id ? 'var(--primary-bg)' : 'transparent'}
            >
              <Building2 size={13} style={{ color: 'var(--gray-400)', flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{b.name}</span>
              {value === b.id && <Check size={13} style={{ color: 'var(--primary)' }} />}
            </div>
          ))}

          {/* Create new option — show when no exact match */}
          {inputVal.trim() && !exactMatch && (
            <div
              onMouseDown={handleCreateNew}
              style={{
                padding: '0.6rem 0.875rem',
                cursor: creating ? 'wait' : 'pointer',
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                fontSize: '0.875rem',
                borderTop: filtered.length > 0 ? '1px solid var(--gray-100)' : 'none',
                color: 'var(--primary)', fontWeight: 600,
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-bg)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Plus size={13} style={{ flexShrink: 0 }} />
              {creating ? 'Creating...' : `Create "${inputVal.trim()}"`}
            </div>
          )}

          {/* Empty state */}
          {filtered.length === 0 && !inputVal.trim() && (
            <div style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'var(--gray-400)', textAlign: 'center' }}>
              No buildings yet — type a name to create one
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Main Form ─────────────────────────────────────────────────────────────────
const ApartmentForm = ({ apartment, onSuccess }) => {
  const isEditing = !!apartment;
  const createMutation = useCreateApartment();
  const updateMutation = useUpdateApartment();

  const [buildingId, setBuildingId] = useState(apartment?.building_id || null);

  // Sync buildingId when apartment prop changes (e.g. switching between edits)
  useEffect(() => {
    setBuildingId(apartment?.building_id || null);
  }, [apartment?.id]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(apartmentSchema),
    defaultValues: apartment ? {
      number: apartment.number,
      floor: apartment.floor,
      rent_amount: apartment.rent_amount,
      status: apartment.status,
      description: apartment.description || '',
    } : {
      status: 'available',
      floor: 1,
    },
  });

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        building_id: buildingId ? parseInt(buildingId, 10) : null,
        floor: data.floor !== '' && data.floor !== undefined ? parseInt(data.floor, 10) : 0,
        rent_amount: parseFloat(data.rent_amount) || 0,
      };
      if (isEditing) {
        await updateMutation.mutateAsync({ id: apartment.id, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onSuccess();
    } catch (error) {
      // mutation onError already shows toast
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
            <Form.Label>
              Building *
              {!buildingId && (
                <span style={{ fontSize: '0.72rem', color: 'var(--warning)', marginLeft: 6, fontWeight: 400 }}>
                  — type a name below to create one
                </span>
              )}
            </Form.Label>
            <BuildingCombobox
              value={buildingId}
              onChange={setBuildingId}
              disabled={isSubmitting}
            />
            {!buildingId && (
              <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 4 }}>
                Select an existing building or type a new name and press Enter / click "Create"
              </div>
            )}
            {buildingId && (
              <div style={{ fontSize: '0.75rem', color: 'var(--success)', marginTop: 4 }}>
                ✓ Building selected
              </div>
            )}
          </Form.Group>
        </Col>

        <Col md={3}>
          <Form.Group className="mb-3">
            <Form.Label>Apartment Number *</Form.Label>
            <Form.Control
              type="text"
              placeholder="e.g., 4B, 101"
              {...register('number')}
              isInvalid={!!errors.number}
              disabled={isSubmitting}
            />
            <Form.Control.Feedback type="invalid">{errors.number?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col md={3}>
          <Form.Group className="mb-3">
            <Form.Label>Floor *</Form.Label>
            <Form.Control
              type="number"
              min="0"
              {...register('floor')}
              isInvalid={!!errors.floor}
              disabled={isSubmitting}
            />
            <Form.Control.Feedback type="invalid">{errors.floor?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Monthly Rent *</Form.Label>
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
            <Form.Control.Feedback type="invalid">{errors.rent_amount?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Status *</Form.Label>
            <Form.Select
              {...register('status')}
              isInvalid={!!errors.status}
              disabled={isSubmitting}
            >
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Under Maintenance</option>
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errors.status?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-4">
        <Form.Label>Description</Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          placeholder="Optional description, amenities, or notes..."
          {...register('description')}
          isInvalid={!!errors.description}
          disabled={isSubmitting}
        />
        <Form.Control.Feedback type="invalid">{errors.description?.message}</Form.Control.Feedback>
        <Form.Text className="text-muted">Maximum 1000 characters</Form.Text>
      </Form.Group>

      <div className="d-flex justify-content-end gap-2">
        <Button variant="secondary" onClick={onSuccess} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting
            ? (isEditing ? 'Updating...' : 'Creating...')
            : (isEditing ? 'Update Apartment' : 'Create Apartment')}
        </Button>
      </div>
      {!buildingId && !isEditing && (
        <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 6 }}>
          No building selected — a default building will be assigned automatically
        </div>
      )}
    </Form>
  );
};

export default ApartmentForm;
