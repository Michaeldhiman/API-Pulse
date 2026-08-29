import { apiClient } from './apiClient.js';

export const authService = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  refreshToken: (refreshToken) => apiClient.post('/auth/refresh', { refreshToken }),
  logout: (refreshToken) => apiClient.post('/auth/logout', { refreshToken }),
  deleteAccount: () => apiClient.delete('/auth/account'),
  getMe: () => apiClient.get('/auth/me'),
};
