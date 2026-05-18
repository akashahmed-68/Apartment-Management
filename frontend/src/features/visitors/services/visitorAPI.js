import { apiClient } from '@/shared/utils/api';

export const visitorService = {
  getVisitors: (params) => apiClient.get('/visitors', params),
  getStats:    ()       => apiClient.get('/visitors/stats'),
  create:      (data)   => apiClient.post('/visitors', data),
  checkIn:     (id)     => apiClient.put(`/visitors/${id}/checkin`, {}),
  checkOut:    (id)     => apiClient.put(`/visitors/${id}/checkout`, {}),
  approve:     (id)     => apiClient.put(`/visitors/${id}/approve`, {}),
  deny:        (id)     => apiClient.put(`/visitors/${id}/deny`, {}),
  destroy:     (id)     => apiClient.delete(`/visitors/${id}`),
};
