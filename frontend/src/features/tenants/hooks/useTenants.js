import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { tenantService } from '../services/tenantAPI';

export const useTenants = (params = {}) => {
  const { search, is_active, page, per_page } = params;

  const { data, isLoading, isFetching, error, refetch } = useQuery(
    ['tenants', page, search, is_active, per_page],
    () => {
      const q = { page };
      if (search) q.search = search;
      if (is_active !== undefined && is_active !== '') q.is_active = is_active;
      if (per_page) q.per_page = per_page;
      return tenantService.getTenants(q);
    },
    { keepPreviousData: false, staleTime: 0 }
  );
  return {
    tenants: data?.data?.data || [],
    pagination: data?.data?.pagination,
    isLoading: isLoading || isFetching,
    error,
    refetch,
  };
};

export const useCreateTenant = () => {
  const queryClient = useQueryClient();
  return useMutation((data) => tenantService.createTenant(data), {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'], refetchActive: true });
      queryClient.invalidateQueries({ queryKey: ['apartments'], refetchActive: true });
      toast.success('Tenant added successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error?.message || 'Failed to add tenant');
    },
  });
};

export const useUpdateTenant = () => {
  const queryClient = useQueryClient();
  return useMutation(({ id, data }) => tenantService.updateTenant(id, data), {
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tenants'], refetchActive: true });
      queryClient.invalidateQueries(['tenant', variables.id]);
      toast.success('Tenant updated successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error?.message || 'Failed to update tenant');
    },
  });
};

export const useToggleTenantStatus = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => tenantService.toggleStatus(id), {
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] });
      const active = res?.data?.data?.is_active;
      toast.success(active ? 'Tenant activated' : 'Tenant deactivated');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error?.message || 'Failed to update status');
    },
  });
};

export const useDeleteTenant = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => tenantService.deleteTenant(id), {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'], refetchActive: true });
      queryClient.invalidateQueries({ queryKey: ['apartments'], refetchActive: true });
      toast.success('Tenant removed successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error?.message || 'Failed to remove tenant');
    },
  });
};
