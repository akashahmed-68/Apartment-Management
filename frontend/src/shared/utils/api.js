import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost/apartment-management-api/index.php',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: false,
});

// Request interceptor — attach auth token
api.interceptors.request.use(
  (config) => {
    if (config.url?.startsWith('/platform-admin/')) {
      const platformToken = localStorage.getItem('platform_admin_token');
      if (platformToken) {
        config.headers.Authorization = `Bearer ${platformToken}`;
      }
    } else if (config.url?.startsWith('/admin/')) {
      const adminToken = localStorage.getItem('admin_token');
      if (adminToken) {
        config.headers.Authorization = `Bearer ${adminToken}`;
      }
    } else {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle auth/subscription errors gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      // Only redirect if not already on auth pages
      const authPaths = ['/login', '/register', '/forgot-password'];
      if (!authPaths.includes(window.location.pathname)) {
        window.location.replace('/login');
      }
    }

    if (error.response?.status === 402) {
      if (window.location.pathname !== '/subscription') {
        window.location.replace('/subscription');
      }
    }

    return Promise.reject(error);
  }
);

// Strip undefined/null values from params so they don't appear in the query string
const cleanParams = (params) => {
  if (!params || typeof params !== 'object') return params;
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );
};

export const apiClient = {
  get: (url, params) => api.get(url, { params: cleanParams(params) }),
  post: (url, data) => api.post(url, data),
  put: (url, data) => api.put(url, data),
  patch: (url, data) => api.patch(url, data),
  delete: (url) => api.delete(url),
};

export default api;
