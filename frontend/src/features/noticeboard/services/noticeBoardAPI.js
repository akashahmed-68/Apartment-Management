import { apiClient } from '@/shared/utils/api';

export const noticeBoardService = {
  // Notices
  getNotices:    (params) => apiClient.get('/notices', params),
  createNotice:  (data)   => apiClient.post('/notices', data),
  deleteNotice:  (id)     => apiClient.delete(`/notices/${id}`),

  // Polls
  getPolls:      ()       => apiClient.get('/polls'),
  createPoll:    (data)   => apiClient.post('/polls', data),
  vote:          (id, optionId) => apiClient.post(`/polls/${id}/vote`, { option_id: optionId }),
  closePoll:     (id)     => apiClient.put(`/polls/${id}/close`, {}),
  deletePoll:    (id)     => apiClient.delete(`/polls/${id}`),
};
