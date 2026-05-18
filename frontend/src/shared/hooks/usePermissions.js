import { useAuth } from '@/context/AuthContext';

/**
 * Hook for checking user permissions.
 * Usage: const { can, canAny } = usePermissions();
 */
const usePermissions = () => {
  const { permissions, hasPermission, hasAnyPermission } = useAuth();
  return {
    permissions,
    can: hasPermission,
    canAny: hasAnyPermission,
  };
};

export default usePermissions;
