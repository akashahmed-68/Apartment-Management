import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { apartmentService } from '../services/apartmentAPI';

export const useApartments = (params = {}) => {
  const { page, search, status, building_id, per_page } = params;

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery(
    ['apartments', page, search, status, building_id, per_page],
    () => {
      const params = { page };
      if (search) params.search = search;
      if (status) params.status = status;
      if (building_id) params.building_id = building_id;
      if (per_page) params.per_page = per_page;
      return apartmentService.getApartments(params);
    },
    {
      keepPreviousData: true,
      staleTime: 30 * 1000,
      retry: false,
    }
  );

  return {
    apartments: data?.data?.data || [],
    pagination: data?.data?.pagination,
    isLoading,
    isFetching,
    error,
    refetch,
  };
};

export const useApartment = (id) => {
  const {
    data,
    isLoading,
    error,
  } = useQuery(
    ['apartment', id],
    () => apartmentService.getApartment(id),
    {
      enabled: !!id,
    }
  );

  return {
    apartment: data?.data?.data,
    isLoading,
    error,
  };
};

export const useCreateApartment = () => {
  const queryClient = useQueryClient();

  return useMutation(
    (data) => apartmentService.createApartment(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['apartments'], refetchActive: true });
        toast.success('Apartment created successfully');
      },
      onError: (error) => {
        const message = error.response?.data?.error?.message || 'Failed to create apartment';
        toast.error(message);
      },
    }
  );
};

export const useUpdateApartment = () => {
  const queryClient = useQueryClient();

  return useMutation(
    ({ id, data }) => apartmentService.updateApartment(id, data),
    {
      onSuccess: (response, variables) => {
        queryClient.invalidateQueries({ queryKey: ['apartments'], refetchActive: true });
        queryClient.invalidateQueries(['apartment', variables.id]);
        toast.success('Apartment updated successfully');
      },
      onError: (error) => {
        const message = error.response?.data?.error?.message || 'Failed to update apartment';
        toast.error(message);
      },
    }
  );
};

export const useDeleteApartment = () => {
  const queryClient = useQueryClient();

  return useMutation(
    (id) => apartmentService.deleteApartment(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['apartments'], refetchActive: true });
        toast.success('Apartment deleted successfully');
      },
      onError: (error) => {
        const message = error.response?.data?.error?.message || 'Failed to delete apartment';
        toast.error(message);
      },
    }
  );
};

export const useBulkUpdateApartments = () => {
  const queryClient = useQueryClient();

  return useMutation(
    ({ apartmentIds, status }) => apartmentService.bulkUpdateStatus(apartmentIds, status),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['apartments'], refetchActive: true });
        toast.success('Apartments updated successfully');
      },
      onError: (error) => {
        const message = error.response?.data?.error?.message || 'Failed to update apartments';
        toast.error(message);
      },
    }
  );
};

export const useApartmentStatistics = () => {
  const {
    data,
    isLoading,
    error,
  } = useQuery(
    ['apartment-statistics'],
    () => apartmentService.getStatistics(),
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  );

  return {
    statistics: data?.data?.data,
    isLoading,
    error,
  };
};