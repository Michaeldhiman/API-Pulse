import { apiClient } from './apiClient.js';

export const apiService = {
  getApis: (params) => apiClient.get('/monitored-apis', { params }),
  getApiById: (id) => apiClient.get(`/monitored-apis/${id}`),
  createApi: (data) => apiClient.post('/monitored-apis', data),
  updateApi: (id, data) => apiClient.patch(`/monitored-apis/${id}`, data),
  deleteApi: (id) => apiClient.delete(`/monitored-apis/${id}`),
  triggerCheck: (id) => apiClient.post(`/monitored-apis/${id}/check-now`),
  triggerManualCheck: (id) => apiClient.post(`/monitored-apis/${id}/check-now`),
  updateAlertConfig: (id, data) => apiClient.patch(`/monitored-apis/${id}/alert-config`, data),
};
