import { useAuth } from '@/context/AuthContext';

const STAFF_NAV_MAP = {
  technician: [
    { path: '/complaints', label: 'Complaints' },
  ],
  security: [
    { path: '/visitors', label: 'Visitors' },
  ],
  accountant: [
    { path: '/payments',  label: 'Payments' },
    { path: '/invoices',  label: 'Invoices' },
    { path: '/expenses',  label: 'Expenses' },
  ],
};

export const useStaffType = () => {
  const { user } = useAuth();
  const staffType = user?.staff_type ?? null;
  const isStaff   = user?.role === 'staff';

  const navItems = isStaff && staffType
    ? (STAFF_NAV_MAP[staffType] ?? [])
    : null; // null means "not staff, use default nav"

  return { staffType, isStaff, navItems };
};
