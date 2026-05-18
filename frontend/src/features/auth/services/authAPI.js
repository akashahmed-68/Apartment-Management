import { apiClient } from '@/shared/utils/api';

export const authService = {
  // User login
  login: (credentials) =>
    apiClient.post('/auth/login', credentials),

  // User registration
  register: (data) =>
    apiClient.post('/auth/register', data),

  // User logout
  logout: () =>
    apiClient.post('/auth/logout'),

  // Get user profile
  getProfile: () =>
    apiClient.get('/auth/profile'),

  // Refresh token
  refreshToken: () =>
    apiClient.post('/auth/refresh'),

  // Forgot password
  forgotPassword: (email) =>
    apiClient.post('/auth/forgot-password', { email }),

  // Reset password
  resetPassword: (data) =>
    apiClient.post('/auth/reset-password', data),

  // Verify email
  verifyEmail: (data) =>
    apiClient.post('/auth/verify-email', data),

  // Resend verification email
  resendVerification: () =>
    apiClient.post('/auth/resend-verification'),
};