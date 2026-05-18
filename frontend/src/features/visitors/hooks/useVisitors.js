import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { visitorService } from '../services/visitorAPI';

export const useVisitors = (params = {}) => {
  const { data, isLoading } = useQuery(
    ['visitors', params],
    () => visitorService.getVisitors(params),
    { keepPreviousData: true, staleTime: 30 * 1000 }
  );
  return {
    visitors:   data?.data?.data   || [],
    pagination: data?.data?.pagination || null,
    isLoading,
  };
};

export const useVisitorStats = () => {
  const { data, isLoading } = useQuery(
    ['visitor-stats'],
    () => visitorService.getStats(),
    { staleTime: 30 * 1000, refetchInterval: 60 * 1000 }
  );
  return { stats: data?.data?.data || null, isLoading };
};

const invalidate = (qc) => {
  qc.invalidateQueries('visitors');
  qc.invalidateQueries('visitor-stats');
};

export const useCreateVisitor = () => {
  const queryClient = useQueryClient();
  return useMutation((data) => visitorService.create(data), {
    onSuccess: () => { invalidate(queryClient); toast.success('Visitor entry created'); },
    onError:   (err) => toast.error(err.response?.data?.error?.message || 'Failed to create entry'),
  });
};

export const useCheckIn = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => visitorService.checkIn(id), {
    onSuccess: () => { invalidate(queryClient); toast.success('Check-in successful'); },
    onError:   (err) => toast.error(err.response?.data?.error?.message || 'Failed to check in'),
  });
};

export const useCheckOut = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => visitorService.checkOut(id), {
    onSuccess: () => { invalidate(queryClient); toast.success('Check-out successful'); },
    onError:   (err) => toast.error(err.response?.data?.error?.message || 'Failed to check out'),
  });
};

export const useApproveVisitor = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => visitorService.approve(id), {
    onSuccess: () => { invalidate(queryClient); toast.success('Visitor approved — pass code generated'); },
    onError:   (err) => toast.error(err.response?.data?.error?.message || 'Failed to approve visitor'),
  });
};

export const useDenyVisitor = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => visitorService.deny(id), {
    onSuccess: () => { invalidate(queryClient); toast.success('Visitor denied'); },
    onError:   (err) => toast.error(err.response?.data?.error?.message || 'Failed to deny visitor'),
  });
};

export const useDeleteVisitor = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => visitorService.destroy(id), {
    onSuccess: () => { invalidate(queryClient); toast.success('Record deleted'); },
    onError:   () => toast.error('Failed to delete record'),
  });
};
