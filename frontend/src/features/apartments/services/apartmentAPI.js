import { apiClient } from '@/shared/utils/api';

export const apartmentService = {
  // Get all apartments with pagination
  getApartments: (params) =>
    apiClient.get('/apartments', params),

  // Get single apartment
  getApartment: (id) =>
    apiClient.get(`/apartments/${id}`),

  // Create new apartment
  createApartment: (data) =>
    apiClient.post('/apartments', data),

  // Update apartment
  updateApartment: (id, data) =>
    apiClient.put(`/apartments/${id}`, data),

  // Delete apartment
  deleteApartment: (id) =>
    apiClient.delete(`/apartments/${id}`),

  // Get apartment tenants
  getApartmentTenants: (id) =>
    apiClient.get(`/apartments/${id}/tenants`),

  // Assign tenant to apartment
  assignTenant: (apartmentId, data) =>
    apiClient.post(`/apartments/${apartmentId}/tenants`, data),

  // Remove tenant from apartment
  removeTenant: (apartmentId, userId) =>
    apiClient.delete(`/apartments/${apartmentId}/tenants/${userId}`),

  // Bulk operations
  bulkUpdateStatus: (apartmentIds, status) =>
    apiClient.post('/apartments/bulk-update-status', {
      apartment_ids: apartmentIds,
      status,
    }),

  // Get apartment statistics
  getStatistics: () =>
    apiClient.get('/apartments/statistics'),
};