import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { complaintService } from '../services/complaintAPI';

export const useComplaints = (params = {}) => {
  const { search, status, priority, page, per_page } = params;

  const { data, isLoading, error, refetch } = useQuery(
    ['complaints', page, search, status, priority, per_page],
    () => complaintService.getComplaints({ search, status, priority, page, per_page }),
    { keepPreviousData: true, staleTime: 5 * 60 * 1000 }
  );
  return {
    complaints: data?.data?.data || [],
    pagination: data?.data?.pagination,
    isLoading,
    error,
    refetch,
  };
};

export const useComplaintStaff = () => {
  const { data, isLoading } = useQuery(
    ['complaint-staff'],
    () => complaintService.getStaff(),
    { staleTime: 5 * 60 * 1000 }
  );
  return { staff: data?.data?.data?.staff || [], isLoading };
};

export const useCreateComplaint = () => {
  const queryClient = useQueryClient();
  return useMutation((data) => complaintService.createComplaint(data), {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'], refetchActive: true });
      toast.success('Complaint submitted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error?.message || 'Failed to submit complaint');
    },
  });
};

export const useUpdateComplaintStatus = () => {
  const queryClient = useQueryClient();
  return useMutation(({ id, status }) => complaintService.updateStatus(id, status), {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'], refetchActive: true });
      toast.success('Status updated');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error?.message || 'Failed to update status');
    },
  });
};

export const useAssignComplaint = () => {
  const queryClient = useQueryClient();
  return useMutation(({ id, assignedTo }) => complaintService.assign(id, assignedTo), {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'], refetchActive: true });
      toast.success('Technician assigned');
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed to assign'),
  });
};

export const useRateComplaint = () => {
  const queryClient = useQueryClient();
  return useMutation(({ id, rating }) => complaintService.rate(id, rating), {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'], refetchActive: true });
      toast.success('Rating submitted, thank you!');
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed to submit rating'),
  });
};

export const useDeleteComplaint = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => complaintService.deleteComplaint(id), {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'], refetchActive: true });
      toast.success('Complaint deleted');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error?.message || 'Failed to delete complaint');
    },
  });
};
