import { apiClient } from '@/shared/utils/api';

export const complaintService = {
  getComplaints:   (params) => apiClient.get('/complaints', params),
  getComplaint:    (id)     => apiClient.get(`/complaints/${id}`),
  createComplaint: (data)   => apiClient.post('/complaints', data),
  updateComplaint: (id, data) => apiClient.put(`/complaints/${id}`, data),
  updateStatus:    (id, status) => apiClient.put(`/complaints/${id}/status`, { status }),
  assign:          (id, assignedTo) => apiClient.put(`/complaints/${id}/assign`, { assigned_to: assignedTo }),
  rate:            (id, rating) => apiClient.post(`/complaints/${id}/rate`, { rating }),
  getStaff:        () => apiClient.get('/complaints/staff'),
  deleteComplaint: (id) => apiClient.delete(`/complaints/${id}`),
};
