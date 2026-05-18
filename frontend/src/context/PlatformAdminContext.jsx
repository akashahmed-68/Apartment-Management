import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { apiClient } from '@/shared/utils/api';

const initialState = {
  admin: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, isLoading: true, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, admin: action.payload.admin, isAuthenticated: true, isLoading: false, error: null };
    case 'AUTH_FAILURE':
      return { ...initialState, isLoading: false, error: action.payload };
    case 'LOGOUT':
      return { ...initialState, isLoading: false };
    default:
      return state;
  }
};

const PlatformAdminContext = createContext(undefined);

export const usePlatformAdmin = () => {
  const ctx = useContext(PlatformAdminContext);
  if (!ctx) throw new Error('usePlatformAdmin must be used within PlatformAdminProvider');
  return ctx;
};

export const PlatformAdminProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const token = localStorage.getItem('platform_admin_token');
    if (token) {
      apiClient.get('/platform-admin/profile')
        .then(res => dispatch({ type: 'AUTH_SUCCESS', payload: res.data.data || res.data }))
        .catch(() => {
          localStorage.removeItem('platform_admin_token');
          dispatch({ type: 'LOGOUT' });
        });
    } else {
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  const login = async (email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const res = await apiClient.post('/platform-admin/login', { email, password });
      const data = res.data.data || res.data;
      localStorage.setItem('platform_admin_token', data.token);
      dispatch({ type: 'AUTH_SUCCESS', payload: data });
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Login failed';
      dispatch({ type: 'AUTH_FAILURE', payload: msg });
      throw err;
    }
  };

  const logout = async () => {
    try { await apiClient.post('/platform-admin/logout'); } catch {}
    localStorage.removeItem('platform_admin_token');
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <PlatformAdminContext.Provider value={{ ...state, login, logout }}>
      {children}
    </PlatformAdminContext.Provider>
  );
};
