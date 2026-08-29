import { ApiService } from '../services/apiService.js';
import { createApiSchema, updateApiSchema, updateAlertConfigSchema } from '../validators/apiValidators.js';
import { ApiResponse } from '../utils/apiResponse.js';

export class ApiController {
  static async createApi(req, res, next) {
    try {
      const validated = createApiSchema.parse(req.body);
      const api = await ApiService.createApi(req.user.id, validated);
      return ApiResponse.success(res, api, 'Monitored API created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getApis(req, res, next) {
    try {
      const apis = await ApiService.getApis(req.user.id, req.query);
      return ApiResponse.success(res, apis, 'Monitored APIs fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getApiById(req, res, next) {
    try {
      const api = await ApiService.getApiById(req.user.id, req.params.id);
      return ApiResponse.success(res, api, 'Monitored API fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  static async updateApi(req, res, next) {
    try {
      const validated = updateApiSchema.parse(req.body);
      const api = await ApiService.updateApi(req.user.id, req.params.id, validated);
      return ApiResponse.success(res, api, 'Monitored API updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async deleteApi(req, res, next) {
    try {
      const result = await ApiService.deleteApi(req.user.id, req.params.id);
      return ApiResponse.success(res, result, 'Monitored API deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  static async triggerCheck(req, res, next) {
    try {
      const result = await ApiService.triggerManualCheck(req.user.id, req.params.id);
      return ApiResponse.success(res, result, 'Manual health check executed successfully');
    } catch (error) {
      next(error);
    }
  }

  static async updateAlertConfig(req, res, next) {
    try {
      const validated = updateAlertConfigSchema.parse(req.body);
      const config = await ApiService.updateAlertConfig(req.user.id, req.params.id, validated);
      return ApiResponse.success(res, config, 'Alert configuration updated successfully');
    } catch (error) {
      next(error);
    }
  }
}
