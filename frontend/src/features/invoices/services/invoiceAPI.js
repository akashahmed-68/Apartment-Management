import { apiClient } from '@/shared/utils/api';

export const invoiceService = {
  getInvoices:  (params) => apiClient.get('/invoices', params),
  getSummary:   (month)  => apiClient.get('/invoices/summary', { month }),
  generate:     (data)   => apiClient.post('/invoices/generate', data),
  markPaid:     (id, data) => apiClient.post(`/invoices/${id}/mark-paid`, data),
  updateStatus: (id, status) => apiClient.put(`/invoices/${id}/status`, { status }),
  markOverdue:  ()       => apiClient.post('/invoices/mark-overdue', {}),
  destroy:      (id)     => apiClient.delete(`/invoices/${id}`),
};
