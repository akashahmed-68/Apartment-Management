import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authService } from '@/features/auth/services/authAPI';

const MOCK_MODE = import.meta.env.VITE_MOCK_AUTH === 'true';
const MOCK_ROLE = import.meta.env.VITE_MOCK_ROLE || 'owner';

const MOCK_USER = {
  id: 1,
  name: MOCK_ROLE === 'owner' ? 'Md. Ariful Islam' : 'Md. Rahim Uddin',
  email: MOCK_ROLE === 'owner' ? 'owner@demo.com' : 'tenant@demo.com',
  role: MOCK_ROLE,
  phone: MOCK_ROLE === 'owner' ? '01711234567' : '01819876543',
};

const MOCK_TENANT = {
  id: 'tenant-001',
  name: 'Ariful Properties Ltd.',
  subdomain: 'ariful-properties',
  plan: 'pro',
  is_active: true,
};

const PERMISSIONS_BY_ROLE = {
  owner: [
    'view-apartments', 'manage-apartments',
    'manage-tenants', 'view-payments', 'manage-rent',
    'view-reports', 'billing-access',
    'submit-complaint', 'manage-complaints',
  ],
  tenant: [
    'view-apartments',
    'pay-rent', 'view-payments',
    'submit-complaint',
  ],
};

const MOCK_PERMISSIONS = PERMISSIONS_BY_ROLE[MOCK_ROLE] || PERMISSIONS_BY_ROLE.owner;

const initialState = {
  user: null,
  tenant: null,
  permissions: [],
  staffType: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        tenant: action.payload.tenant,
        permissions: action.payload.permissions,
        staffType: action.payload.staffType ?? null,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        user: null,
        tenant: null,
        permissions: [],
        staffType: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      return {
        ...initialState,
        isLoading: false,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: action.payload,
      };
    case 'UPDATE_TENANT':
      return {
        ...state,
        tenant: action.payload,
      };
    default:
      return state;
  }
};

const AuthContext = createContext(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check for existing authentication on mount
  useEffect(() => {
    const initAuth = async () => {
      if (MOCK_MODE) {
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user: MOCK_USER, tenant: MOCK_TENANT, permissions: MOCK_PERMISSIONS },
        });
        return;
      }

      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          dispatch({ type: 'AUTH_START' });
          const response = await authService.getProfile();
          const userData = response.data.data;
          dispatch({
            type: 'AUTH_SUCCESS',
            payload: {
              user: userData,
              tenant: userData.organization || response.data.data.tenant,
              permissions: userData.permissions || [],
              staffType: userData.staff_type ?? null,
            },
          });
        } catch (error) {
          localStorage.removeItem('auth_token');
          dispatch({ type: 'AUTH_FAILURE', payload: 'Session expired' });
        }
      } else {
        dispatch({ type: 'LOGOUT' });
      }
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    if (MOCK_MODE) {
      dispatch({
        type: 'AUTH_SUCCESS',
        payload: { user: MOCK_USER, tenant: MOCK_TENANT, permissions: MOCK_PERMISSIONS },
      });
      return;
    }

    try {
      dispatch({ type: 'AUTH_START' });
      const response = await authService.login({ email, password });
      const responseData = response.data.data;
      localStorage.setItem('auth_token', responseData.token);
      dispatch({
        type: 'AUTH_SUCCESS',
        payload: {
          user: responseData.user,
          tenant: responseData.user?.organization || responseData.tenant,
          permissions: responseData.user?.permissions || responseData.permissions || [],
          staffType: responseData.user?.staff_type ?? null,
        },
      });
    } catch (error) {
      const errorMessage = error.response?.data?.error?.message || 'Login failed';
      dispatch({ type: 'AUTH_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  const register = async (data) => {
    if (MOCK_MODE) {
      dispatch({
        type: 'AUTH_SUCCESS',
        payload: { user: { ...MOCK_USER, name: data.name, email: data.email }, tenant: { ...MOCK_TENANT, name: data.tenant_name }, permissions: MOCK_PERMISSIONS },
      });
      return;
    }

    try {
      dispatch({ type: 'AUTH_START' });
      await authService.register(data);
      // Don't auto-login — redirect to login page instead
      dispatch({ type: 'LOGOUT' });
    } catch (error) {
      const errorMessage = error.response?.data?.error?.message || 'Registration failed';
      dispatch({ type: 'AUTH_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  const logout = async () => {
    if (MOCK_MODE) {
      dispatch({ type: 'LOGOUT' });
      return;
    }

    try {
      await authService.logout();
    } catch {
      // logout API failure is non-critical; proceed with local cleanup
    } finally {
      localStorage.removeItem('auth_token');
      dispatch({ type: 'LOGOUT' });
    }
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const hasPermission = (permission) => {
    return state.permissions.includes(permission);
  };

  const hasAnyPermission = (permissions) => {
    return permissions.some(permission => state.permissions.includes(permission));
  };

  const refreshAuth = async () => {
    try {
      const response = await authService.getProfile();
      const userData = response.data.data;
      dispatch({
        type: 'AUTH_SUCCESS',
        payload: {
          user: userData,
          tenant: userData.organization || response.data.data.tenant,
          permissions: userData.permissions || [],
          staffType: userData.staff_type ?? null,
        },
      });
    } catch (error) {
      dispatch({ type: 'AUTH_FAILURE', payload: 'Failed to refresh authentication' });
      throw error;
    }
  };

  const value = {
    ...state,
    staffType: state.staffType,
    login,
    register,
    logout,
    clearError,
    hasPermission,
    hasAnyPermission,
    refreshAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};