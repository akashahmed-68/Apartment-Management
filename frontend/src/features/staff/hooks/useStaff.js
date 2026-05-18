import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { staffService } from '../services/staffAPI';

export const useStaff = (params = {}) => {
  const { data, isLoading } = useQuery(
    ['staff', params],
    () => staffService.getStaff(params),
    { staleTime: 5 * 60 * 1000 }
  );
  return { staff: data?.data?.data?.staff || [], isLoading };
};

export const useAttendance = (date) => {
  const { data, isLoading } = useQuery(
    ['attendance', date],
    () => staffService.getAttendance(date),
    { staleTime: 30 * 1000 }
  );
  return {
    attendance: data?.data?.data?.attendance || [],
    date:       data?.data?.data?.date || date,
    isLoading,
  };
};

export const useAttendanceReport = (month) => {
  const { data, isLoading } = useQuery(
    ['attendance-report', month],
    () => staffService.getAttendanceReport(month),
    { staleTime: 2 * 60 * 1000 }
  );
  return { report: data?.data?.data || null, isLoading };
};

export const useCreateStaff = () => {
  const queryClient = useQueryClient();
  return useMutation((data) => staffService.createStaff(data), {
    onSuccess: () => { queryClient.invalidateQueries('staff'); toast.success('Staff member added'); },
    onError:   (err) => toast.error(err.response?.data?.error?.message || 'Failed to add staff'),
  });
};

export const useUpdateStaff = () => {
  const queryClient = useQueryClient();
  return useMutation(({ id, ...data }) => staffService.updateStaff(id, data), {
    onSuccess: () => { queryClient.invalidateQueries('staff'); toast.success('Staff updated successfully'); },
    onError:   (err) => toast.error(err.response?.data?.error?.message || 'Failed to update staff'),
  });
};

export const useDeleteStaff = () => {
  const queryClient = useQueryClient();
  return useMutation((id) => staffService.deleteStaff(id), {
    onSuccess: () => { queryClient.invalidateQueries('staff'); toast.success('Staff member deactivated'); },
    onError:   () => toast.error('Failed to deactivate staff'),
  });
};

export const useSaveAttendance = () => {
  const queryClient = useQueryClient();
  return useMutation((data) => staffService.saveAttendance(data), {
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries(['attendance', vars.date]);
      queryClient.invalidateQueries('attendance-report');
      toast.success('Attendance saved successfully');
    },
    onError: () => toast.error('Failed to save attendance'),
  });
};
