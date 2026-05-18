import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { expenseService } from '../services/expenseAPI';

export const useExpenses = (params = {}) => {
  const { data, isLoading } = useQuery(
    ['expenses', params],
    () => expenseService.getExpenses(params),
    { keepPreviousData: true, staleTime: 0, cacheTime: 0, retry: false }
  );
  return {
    expenses:   data?.data?.data   || [],
    pagination: data?.data?.pagination || null,
    isLoading,
  };
};

export const useExpenseSummary = (month) => {
  const { data, isLoading } = useQuery(
    ['expense-summary', month],
    () => expenseService.getSummary(month),
    { staleTime: 0, cacheTime: 0, retry: false }
  );
  return { summary: data?.data?.data || null, isLoading };
};

export const useExpenseCategories = () => {
  const { data, isLoading } = useQuery(
    ['expense-categories'],
    () => expenseService.getCategories(),
    { staleTime: 0, cacheTime: 0, refetchOnMount: true }
  );
  return { categories: data?.data?.data?.categories || [], isLoading };
};

export const useCreateExpense = () => {
  const queryClient = useQueryClient();
  return useMutation((data) => expenseService.createExpense(data), {
    onSuccess: () => {
      queryClient.invalidateQueries('expenses');
      queryClient.invalidateQueries('expense-summary');
      toast.success('Expense saved successfully');
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed to save expense'),
  });
};

export const useUpdateExpense = () => {
  const queryClient = useQueryClient();
  return useMutation(({ id, ...data }) => expenseService.updateExpense(id, data), {
    onSuccess: () => {
      queryClient.invalidateQueries('expenses');
      queryClient.invalidateQueries('expense-summary');
      toast.success('Expense updated successfully');
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed to update expense'),
  });
};

export const useDeleteExpense = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => expenseService.deleteExpense(id), {
    onSuccess: () => {
      queryClient.invalidateQueries('expenses');
      queryClient.invalidateQueries('expense-summary');
      toast.success('Expense deleted');
    },
    onError: () => toast.error('Failed to delete expense'),
  });
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();
  return useMutation((data) => expenseService.createCategory(data), {
    onSuccess: () => {
      queryClient.invalidateQueries('expense-categories');
      toast.success('Category created');
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed to create category'),
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => expenseService.deleteCategory(id), {
    onSuccess: () => {
      queryClient.invalidateQueries('expense-categories');
      queryClient.invalidateQueries('expenses');
      toast.success('Category deleted');
    },
    onError: () => toast.error('Failed to delete category'),
  });
};
