import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { invoiceService } from '../services/invoiceAPI';

export const useInvoices = (params = {}) => {
  const { data, isLoading, error } = useQuery(
    ['invoices', params],
    () => invoiceService.getInvoices(params),
    { keepPreviousData: true, staleTime: 0, cacheTime: 0, retry: false }
  );
  return {
    invoices:   data?.data?.data   || [],
    pagination: data?.data?.pagination || null,
    isLoading,
    error,
  };
};

export const useInvoiceSummary = (month) => {
  const { data, isLoading } = useQuery(
    ['invoice-summary', month],
    () => invoiceService.getSummary(month),
    { staleTime: 0, cacheTime: 0, retry: false }
  );
  return { summary: data?.data?.data || null, isLoading };
};

export const useGenerateInvoices = () => {
  const queryClient = useQueryClient();
  return useMutation((data) => invoiceService.generate(data), {
    onSuccess: (res) => {
      queryClient.invalidateQueries('invoices');
      queryClient.invalidateQueries('invoice-summary');
      const count = res?.data?.data?.generated ?? 0;
      toast.success(count > 0 ? `${count} invoice(s) generated` : 'All invoices for this month already exist');
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed to generate invoices'),
  });
};

export const useMarkInvoicePaid = () => {
  const queryClient = useQueryClient();
  return useMutation(({ id, ...data }) => invoiceService.markPaid(id, data), {
    onSuccess: () => {
      queryClient.invalidateQueries('invoices');
      queryClient.invalidateQueries('invoice-summary');
      queryClient.invalidateQueries('payments');
      toast.success('Invoice marked as paid');
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed to mark as paid'),
  });
};

export const useMarkOverdue = () => {
  const queryClient = useQueryClient();
  return useMutation(() => invoiceService.markOverdue(), {
    onSuccess: (res) => {
      queryClient.invalidateQueries('invoices');
      queryClient.invalidateQueries('invoice-summary');
      const count = res?.data?.data?.marked_overdue ?? 0;
      toast.success(`${count} invoice(s) marked as overdue`);
    },
    onError: () => toast.error('Failed to mark overdue invoices'),
  });
};

export const useDeleteInvoice = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => invoiceService.destroy(id), {
    onSuccess: () => {
      queryClient.invalidateQueries('invoices');
      queryClient.invalidateQueries('invoice-summary');
      toast.success('Invoice deleted');
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed to delete invoice'),
  });
};
