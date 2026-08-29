import { apiClient } from './apiClient.js';

export const metricsService = {
  getDashboardSummary: () => apiClient.get('/dashboard/summary'),
  getApiMetrics: (apiId, timeframe = '24h') =>
    apiClient.get(`/monitored-apis/${apiId}/metrics`, { params: { timeframe } }),
  getApiChecks: (apiId, params) =>
    apiClient.get(`/monitored-apis/${apiId}/checks`, { params }),
  getApiIncidents: (apiId) =>
    apiClient.get(`/monitored-apis/${apiId}/incidents`),
};
