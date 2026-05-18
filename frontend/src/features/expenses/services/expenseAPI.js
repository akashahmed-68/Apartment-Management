import { apiClient } from '@/shared/utils/api';

export const expenseService = {
  getExpenses:      (params) => apiClient.get('/expenses', params),
  getSummary:       (month)  => apiClient.get('/expenses/summary', { month }),
  createExpense:    (data)   => apiClient.post('/expenses', data),
  updateExpense:    (id, data) => apiClient.put(`/expenses/${id}`, data),
  deleteExpense:    (id)     => apiClient.delete(`/expenses/${id}`),

  getCategories:    ()       => apiClient.get('/expenses/categories'),
  createCategory:   (data)   => apiClient.post('/expenses/categories', data),
  deleteCategory:   (id)     => apiClient.delete(`/expenses/categories/${id}`),
};
