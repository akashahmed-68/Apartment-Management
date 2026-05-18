import { apiClient } from '@/shared/utils/api';

export const staffService = {
  getStaff:           (params) => apiClient.get('/staff', params),
  createStaff:        (data)   => apiClient.post('/staff', data),
  updateStaff:        (id, data) => apiClient.put(`/staff/${id}`, data),
  deleteStaff:        (id)     => apiClient.delete(`/staff/${id}`),

  getAttendance:      (date)   => apiClient.get('/staff/attendance', { date }),
  saveAttendance:     (data)   => apiClient.post('/staff/attendance', data),
  getAttendanceReport:(month)  => apiClient.get('/staff/attendance/report', { month }),
};
