import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { adminService } from '@/features/admin/services/adminAPI';

const initialState = {
  admin: null,
  permissions: [],
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, isLoading: true, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, admin: action.payload.admin, permissions: action.payload.permissions, isAuthenticated: true, isLoading: false, error: null };
    case 'AUTH_FAILURE':
      return { ...initialState, isLoading: false, error: action.payload };
    case 'LOGOUT':
      return { ...initialState, isLoading: false };
    default:
      return state;
  }
};

const SuperAdminContext = createContext(undefined);

export const useSuperAdmin = () => {
  const ctx = useContext(SuperAdminContext);
  if (!ctx) throw new Error('useSuperAdmin must be used within SuperAdminProvider');
  return ctx;
};

export const SuperAdminProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      adminService.getProfile()
        .then(res => dispatch({ type: 'AUTH_SUCCESS', payload: res.data.data || res.data }))
        .catch(() => {
          localStorage.removeItem('admin_token');
          dispatch({ type: 'LOGOUT' });
        });
    } else {
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  const login = async (email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const res = await adminService.login({ email, password });
      localStorage.setItem('admin_token', res.data.data?.token || res.data.token);
      dispatch({ type: 'AUTH_SUCCESS', payload: res.data.data || res.data });
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Login failed';
      dispatch({ type: 'AUTH_FAILURE', payload: msg });
      throw err;
    }
  };

  const logout = async () => {
    try { await adminService.logout(); } catch {}
    localStorage.removeItem('admin_token');
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <SuperAdminContext.Provider value={{ ...state, login, logout }}>
      {children}
    </SuperAdminContext.Provider>
  );
};
