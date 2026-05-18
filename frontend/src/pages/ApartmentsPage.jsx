import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import ApartmentList from '@/features/apartments/components/ApartmentList';
import ApartmentForm from '@/features/apartments/components/ApartmentForm';
import ApartmentTenants from '@/features/apartments/components/ApartmentTenants';

const ApartmentsPage = () => {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showTenantsModal, setShowTenantsModal] = useState(false);
  const [selectedApartment, setSelectedApartment] = useState(null);

  const handleCreateClick = () => {
    setShowCreateModal(true);
  };

  const handleEditClick = (apartment) => {
    setSelectedApartment(apartment);
    setShowEditModal(true);
  };

  const handleViewTenants = (apartment) => {
    setSelectedApartment(apartment);
    setShowTenantsModal(true);
  };

  const handleCloseModals = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    setShowTenantsModal(false);
    setSelectedApartment(null);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 mb-1">Apartments</h1>
          <p className="text-muted mb-0">Manage your apartment units and occupancy</p>
        </div>
      </div>

      <ApartmentList
        initialSearch={initialSearch}
        onCreateClick={handleCreateClick}
        onEditClick={handleEditClick}
        onViewTenants={handleViewTenants}
      />

      {/* Create Apartment Modal */}
      <Modal show={showCreateModal} onHide={handleCloseModals} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Add New Apartment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ApartmentForm onSuccess={handleCloseModals} />
        </Modal.Body>
      </Modal>

      {/* Edit Apartment Modal */}
      <Modal show={showEditModal} onHide={handleCloseModals} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Apartment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedApartment && (
            <ApartmentForm
              apartment={selectedApartment}
              onSuccess={handleCloseModals}
            />
          )}
        </Modal.Body>
      </Modal>

      {/* Tenants Modal */}
      <Modal show={showTenantsModal} onHide={handleCloseModals} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            Manage Tenants - Apartment {selectedApartment?.number}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedApartment && <ApartmentTenants apartment={selectedApartment} />}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ApartmentsPage;