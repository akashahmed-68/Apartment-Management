import { apiClient } from '@/shared/utils/api';

export const paymentService = {
  getPayments: (params) => apiClient.get('/payments', params),
  getPayment: (id) => apiClient.get(`/payments/${id}`),
  createPayment: (data) => apiClient.post('/payments', data),
  updatePaymentStatus: (id, status) => apiClient.put(`/payments/${id}/status`, { status }),
  getReceipt: (id) => apiClient.get(`/payments/${id}/receipt`),
  exportPayments: (params) => apiClient.get('/payments/export', params),
};
