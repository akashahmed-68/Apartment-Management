import React from 'react';
import { Navigate } from 'react-router-dom';
import { useStaffType } from '@/shared/hooks/useStaffType';
import { useAuth } from '@/context/AuthContext';

const StaffTypeGuard = ({ requiredPermission, children }) => {
  const { isAuthenticated, hasPermission } = useAuth();
  const { isStaff } = useStaffType();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  // Non-staff users: use normal permission check
  if (!isStaff) {
    if (requiredPermission && !hasPermission(requiredPermission)) {
      return <Navigate to="/unauthorized" replace />;
    }
    return children;
  }

  // Staff users: check permission
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default StaffTypeGuard;
