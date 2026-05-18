import React, { useState, useEffect } from 'react';
import { Card, Button, Form, InputGroup } from 'react-bootstrap';
import { Search, Plus, MoreVertical, Edit, Trash2, Users } from 'lucide-react';
import { useQuery } from 'react-query';
import { useApartments, useDeleteApartment } from '../hooks/useApartments';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/shared/utils/api';
import { formatCurrency, getStatusBadgeClass, formatApartmentNumber } from '@/shared/utils/formatters';
import Pagination from '@/shared/components/DataDisplay/Pagination';
import LoadingSpinner from '@/shared/components/DataDisplay/LoadingSpinner';
import { thStyle, tdStyle, PortalDropdown, DropdownItem, DropdownDivider } from '@/shared/components/DataDisplay/TableStyles';

// Simple debounce hook
function useDebounce(value, delay = 400) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const t = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(t);
    }, [value, delay]);
    return debounced;
}

const ApartmentList = ({
    onCreateClick,
    onEditClick,
    onViewTenants,
    initialSearch = '',
}) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [search, setSearch] = useState(initialSearch);
    const [statusFilter, setStatusFilter] = useState('');
    const [buildingFilter, setBuildingFilter] = useState('');
    const [selectedApartments, setSelectedApartments] = useState([]);

    // Sync when URL search param changes (e.g. from navbar search)
    useEffect(() => {
        setSearch(initialSearch);
        setCurrentPage(1);
    }, [initialSearch]);

    const { hasPermission } = useAuth();

    const debouncedSearch = useDebounce(search, 400);

    const { data: buildingsData } = useQuery(
        ['buildings'],
        () => apiClient.get('/buildings'),
        { staleTime: 60 * 1000 }
    );
    const buildings = buildingsData?.data?.data?.buildings || [];

    const { apartments, pagination, isLoading, isFetching, error } = useApartments({
        page: currentPage,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
        building_id: buildingFilter || undefined,
    });

    const deleteApartmentMutation = useDeleteApartment();

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setCurrentPage(1);
    };

    const handleDelete = async (apartment) => {
        if (window.confirm(`Are you sure you want to delete apartment ${apartment.number}?`)) {
            await deleteApartmentMutation.mutateAsync(apartment.id);
        }
    };

    const handleSelectAll = (checked) => {
        if (checked) {
            setSelectedApartments(apartments.map(apt => apt.id));
        } else {
            setSelectedApartments([]);
        }
    };

    const handleSelectApartment = (apartmentId, checked) => {
        if (checked) {
            setSelectedApartments(prev => [...prev, apartmentId]);
        } else {
            setSelectedApartments(prev => prev.filter(id => id !== apartmentId));
        }
    };

    if (isLoading) {
        return <LoadingSpinner />;
    }

    if (error) {
        const msg = error?.response?.data?.error?.message || error?.message || 'Failed to load apartments';
        return (
            <Card>
                <Card.Body className="text-center py-5">
                    <p className="text-danger mb-3">{msg}</p>
                    <Button variant="outline-primary" onClick={() => window.location.reload()}>Retry</Button>
                </Card.Body>
            </Card>
        );
    }

    return (
        <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Apartments {isFetching && !isLoading && <span className="spinner-border spinner-border-sm ms-2" style={{ width: 14, height: 14, borderWidth: 2 }} />}</h5>
                {hasPermission('manage-apartments') && (
                    <Button variant="primary" onClick={onCreateClick}>
                        <Plus size={16} className="me-2" />
                        Add Apartment
                    </Button>
                )}
            </Card.Header>

            <Card.Body>
                {/* Search and Filters */}
                <div className="row mb-3 g-2">
                    <div className="col-md-4">
                        <InputGroup>
                            <InputGroup.Text><Search size={16} /></InputGroup.Text>
                            <Form.Control
                                type="text"
                                placeholder="Search by apartment no. (e.g. 4B, 201)..."
                                value={search}
                                onChange={handleSearchChange}
                            />
                            {search && (
                                <Button variant="outline-secondary" onClick={() => { setSearch(''); setCurrentPage(1); }}>×</Button>
                            )}
                        </InputGroup>
                    </div>
                    <div className="col-md-3">
                        <Form.Select
                            value={buildingFilter}
                            onChange={(e) => {
                                setBuildingFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                        >
                            <option value="">All Buildings</option>
                            {buildings.map(b => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </Form.Select>
                    </div>
                    <div className="col-md-3">
                        <Form.Select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                        >
                            <option value="">All Statuses</option>
                            <option value="available">Available</option>
                            <option value="occupied">Occupied</option>
                            <option value="maintenance">Maintenance</option>
                        </Form.Select>
                    </div>
                    {(search || statusFilter || buildingFilter) && (
                        <div className="col-md-2">
                            <Button
                                variant="outline-danger"
                                className="w-100"
                                onClick={() => { setSearch(''); setStatusFilter(''); setBuildingFilter(''); setCurrentPage(1); }}
                            >
                                Clear
                            </Button>
                        </div>
                    )}
                </div>

                {/* Bulk Actions */}
                {selectedApartments.length > 0 && hasPermission('manage-apartments') && (
                    <div className="alert alert-info">
                        <div className="d-flex justify-content-between align-items-center">
                            <span>{selectedApartments.length} apartments selected</span>
                            <div>
                                <Button variant="outline-primary" size="sm" className="me-2">
                                    Bulk Edit
                                </Button>
                                <Button variant="outline-danger" size="sm">
                                    Bulk Delete
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Apartments Table */}
                <div className="table-responsive">
                    <table className="table mb-0" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
                        <thead>
                            <tr>
                                {hasPermission('manage-apartments') && (
                                    <th style={{ ...thStyle, width: 40 }}>
                                        <Form.Check
                                            type="checkbox"
                                            checked={selectedApartments.length === apartments.length && apartments.length > 0}
                                            onChange={(e) => handleSelectAll(e.target.checked)}
                                        />
                                    </th>
                                )}
                                <th style={thStyle}>Apartment</th>
                                <th style={thStyle}>Building</th>
                                <th style={thStyle}>Rent</th>
                                <th style={thStyle}>Status</th>
                                <th style={thStyle}>Tenants</th>
                                <th style={{ ...thStyle, width: 60, textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {apartments.map((apartment, idx) => (
                                <tr key={apartment.id}
                                    style={{ borderBottom: idx < apartments.length - 1 ? '1px solid var(--gray-100)' : 'none' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                                    onMouseLeave={e => e.currentTarget.style.background = ''}
                                >
                                    {hasPermission('manage-apartments') && (
                                        <td style={tdStyle}>
                                            <Form.Check
                                                type="checkbox"
                                                checked={selectedApartments.includes(apartment.id)}
                                                onChange={(e) => handleSelectApartment(apartment.id, e.target.checked)}
                                            />
                                        </td>
                                    )}
                                    <td style={tdStyle}>
                                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--gray-800)' }}>
                                            {formatApartmentNumber(apartment.number, apartment.floor)}
                                        </div>
                                        {apartment.description && (
                                            <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)', marginTop: 2 }}>{apartment.description}</div>
                                        )}
                                    </td>
                                    <td style={{ ...tdStyle, fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                                        {apartment.building_name || apartment.building?.name || <span style={{ color: 'var(--gray-300)' }}>—</span>}
                                    </td>
                                    <td style={tdStyle}>
                                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--gray-900)' }}>
                                            {formatCurrency(apartment.rent_amount)}
                                        </span>
                                    </td>
                                    <td style={tdStyle}>
                                        <span className={getStatusBadgeClass(apartment.status)} style={{ borderRadius: 20, padding: '0.25em 0.7em' }}>
                                            {apartment.status ? apartment.status.charAt(0).toUpperCase() + apartment.status.slice(1) : 'Unknown'}
                                        </span>
                                    </td>
                                    <td style={tdStyle}>
                                        <Button variant="link" size="sm" onClick={() => onViewTenants(apartment)} className="p-0"
                                            style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
                                            <Users size={13} className="me-1" />View
                                        </Button>
                                    </td>
                                    <td style={{ ...tdStyle, textAlign: 'center' }}>
                                        <PortalDropdown
                                            trigger={(toggle) => (
                                                <button className="btn btn-sm btn-outline-secondary" onClick={toggle} style={{ boxShadow: 'none' }}>
                                                    <MoreVertical size={14} />
                                                </button>
                                            )}
                                        >
                                            <DropdownItem icon={Edit}  label="Edit"            onClick={() => onEditClick(apartment)} />
                                            <DropdownItem icon={Users} label="Manage Tenants"  onClick={() => onViewTenants(apartment)} />
                                            {hasPermission('manage-apartments') && (
                                                <>
                                                    <DropdownDivider />
                                                    <DropdownItem icon={Trash2} label="Delete" onClick={() => handleDelete(apartment)} danger />
                                                </>
                                            )}
                                        </PortalDropdown>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {apartments.length === 0 && (
                    <div className="text-center py-4">
                        <p className="text-muted">No apartments found</p>
                        {hasPermission('manage-apartments') && (
                            <Button variant="primary" onClick={onCreateClick}>
                                <Plus size={16} className="me-2" />
                                Add Your First Apartment
                            </Button>
                        )}
                    </div>
                )}

                {/* Pagination */}
                {pagination && pagination.total > pagination.per_page && (
                    <div className="d-flex justify-content-center mt-3">
                        <Pagination
                            currentPage={pagination.current_page}
                            totalPages={pagination.last_page}
                            onPageChange={setCurrentPage}
                        />
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

export default ApartmentList;