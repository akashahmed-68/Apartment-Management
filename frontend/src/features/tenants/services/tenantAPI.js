import { apiClient } from '@/shared/utils/api';

export const tenantService = {
  getTenants: (params) => apiClient.get('/tenants', params),
  getTenant: (id) => apiClient.get(`/tenants/${id}`),
  createTenant: (data) => apiClient.post('/tenants', data),
  updateTenant: (id, data) => apiClient.put(`/tenants/${id}`, data),
  deleteTenant: (id) => apiClient.delete(`/tenants/${id}`),
  toggleStatus: (id) => apiClient.put(`/tenants/${id}/toggle-status`),
  getAvailableApartments: () => apiClient.get('/apartments', { status: 'available' }),
};
