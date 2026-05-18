import { apiClient } from '@/shared/utils/api';

export const adminService = {
  // Auth
  login: (credentials) => apiClient.post('/admin/login', credentials),
  logout: () => apiClient.post('/admin/logout'),
  getProfile: () => apiClient.get('/admin/profile'),

  // Platform Stats
  getStats: () => apiClient.get('/admin/stats'),

  // Organizations
  getOrganizations: (params) => apiClient.get('/admin/organizations', params),
  getOrganization: (id) => apiClient.get(`/admin/organizations/${id}`),
  toggleOrganization: (id) => apiClient.put(`/admin/organizations/${id}/toggle`),
  updateOrganizationPlan: (id, plan) => apiClient.put(`/admin/organizations/${id}/plan`, { plan }),
  deleteOrganization: (id) => apiClient.delete(`/admin/organizations/${id}`),

  // Users
  getUsers: (params) => apiClient.get('/admin/users', params),
  updateUserRole: (id, role) => apiClient.put(`/admin/users/${id}/role`, { role }),
  toggleUser: (id) => apiClient.put(`/admin/users/${id}/toggle`),

  // Super Admins
  getSuperAdmins: () => apiClient.get('/admin/super-admins'),
  createSuperAdmin: (data) => apiClient.post('/admin/super-admins', data),
  toggleSuperAdmin: (id) => apiClient.put(`/admin/super-admins/${id}/toggle`),
};
