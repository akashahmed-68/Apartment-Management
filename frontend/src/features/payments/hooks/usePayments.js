import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { paymentService } from '../services/paymentAPI';

export const usePayments = (params = {}) => {
  const { search, status, apartment_id, from_date, to_date, page, per_page } = params;

  const { data, isLoading, error, refetch } = useQuery(
    ['payments', { page, search, status, apartment_id, from_date, to_date, per_page }],
    () => paymentService.getPayments({ search, status, apartment_id, from_date, to_date, page, per_page }),
    { keepPreviousData: true, staleTime: 0, retry: false }
  );
  return {
    payments: data?.data?.data || [],
    pagination: data?.data?.pagination,
    isLoading,
    error,
    refetch,
  };
};

export const useCreatePayment = () => {
  const queryClient = useQueryClient();
  return useMutation((data) => paymentService.createPayment(data), {
    onSuccess: () => {
      queryClient.invalidateQueries('payments');
      toast.success('Payment recorded successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error?.message || 'Failed to record payment');
    },
  });
};

export const useUpdatePaymentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation(({ id, status }) => paymentService.updatePaymentStatus(id, status), {
    onSuccess: () => {
      queryClient.invalidateQueries('payments');
      toast.success('Payment status updated');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error?.message || 'Failed to update status');
    },
  });
};
