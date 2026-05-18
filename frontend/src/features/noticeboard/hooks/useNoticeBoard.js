import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { noticeBoardService } from '../services/noticeBoardAPI';

// ── Notices ───────────────────────────────────────────────────────────────────
export const useNotices = (params = {}) => {
  const { data, isLoading } = useQuery(
    ['notices', params],
    () => noticeBoardService.getNotices(params),
    { staleTime: 60 * 1000 }
  );
  return {
    notices:    data?.data?.data    || [],
    pagination: data?.data?.pagination || null,
    isLoading,
  };
};

export const useCreateNotice = () => {
  const queryClient = useQueryClient();
  return useMutation((data) => noticeBoardService.createNotice(data), {
    onSuccess: () => { queryClient.invalidateQueries('notices'); toast.success('Notice published'); },
    onError:   (err) => toast.error(err.response?.data?.error?.message || 'Failed to publish notice'),
  });
};

export const useDeleteNotice = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => noticeBoardService.deleteNotice(id), {
    onSuccess: () => { queryClient.invalidateQueries('notices'); toast.success('Notice deleted'); },
    onError:   () => toast.error('Failed to delete notice'),
  });
};

// ── Polls ─────────────────────────────────────────────────────────────────────
export const usePolls = () => {
  const { data, isLoading } = useQuery(
    ['polls'],
    () => noticeBoardService.getPolls(),
    { staleTime: 30 * 1000 }
  );
  return { polls: data?.data?.data?.polls || [], isLoading };
};

export const useCreatePoll = () => {
  const queryClient = useQueryClient();
  return useMutation((data) => noticeBoardService.createPoll(data), {
    onSuccess: () => { queryClient.invalidateQueries('polls'); toast.success('Poll created'); },
    onError:   (err) => toast.error(err.response?.data?.error?.message || 'Failed to create poll'),
  });
};

export const useVote = () => {
  const queryClient = useQueryClient();
  return useMutation(({ pollId, optionId }) => noticeBoardService.vote(pollId, optionId), {
    onSuccess: () => { queryClient.invalidateQueries('polls'); toast.success('Vote submitted!'); },
    onError:   (err) => toast.error(err.response?.data?.error?.message || 'Failed to submit vote'),
  });
};

export const useClosePoll = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => noticeBoardService.closePoll(id), {
    onSuccess: () => { queryClient.invalidateQueries('polls'); toast.success('Poll closed'); },
    onError:   () => toast.error('Failed to close poll'),
  });
};

export const useDeletePoll = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => noticeBoardService.deletePoll(id), {
    onSuccess: () => { queryClient.invalidateQueries('polls'); toast.success('Poll deleted'); },
    onError:   () => toast.error('Failed to delete poll'),
  });
};
