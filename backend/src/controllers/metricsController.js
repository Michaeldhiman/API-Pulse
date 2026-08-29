import { MetricsService } from '../services/metricsService.js';
import { ApiResponse } from '../utils/apiResponse.js';

export class MetricsController {
  static async getDashboardSummary(req, res, next) {
    try {
      const summary = await MetricsService.getDashboardSummary(req.user.id);
      return ApiResponse.success(res, summary, 'Dashboard summary fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getApiMetrics(req, res, next) {
    try {
      const metrics = await MetricsService.getApiMetrics(req.user.id, req.params.id, req.query.timeframe);
      return ApiResponse.success(res, metrics, 'API metrics fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getApiChecks(req, res, next) {
    try {
      const result = await MetricsService.getApiChecks(req.user.id, req.params.id, req.query);
      return ApiResponse.success(res, result, 'API checks history fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getApiIncidents(req, res, next) {
    try {
      const incidents = await MetricsService.getApiIncidents(req.user.id, req.params.id);
      return ApiResponse.success(res, incidents, 'API incidents fetched successfully');
    } catch (error) {
      next(error);
    }
  }
}
