import { AuthService } from '../services/authService.js';
import { registerSchema, loginSchema, refreshTokenSchema } from '../validators/authValidators.js';
import { ApiResponse } from '../utils/apiResponse.js';

export class AuthController {
  static async register(req, res, next) {
    try {
      const validated = registerSchema.parse(req.body);
      const result = await AuthService.register(validated);
      return ApiResponse.success(res, result, 'Registration successful', 201);
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const validated = loginSchema.parse(req.body);
      const result = await AuthService.login(validated);
      return ApiResponse.success(res, result, 'Login successful', 200);
    } catch (error) {
      next(error);
    }
  }

  static async refreshToken(req, res, next) {
    try {
      const validated = refreshTokenSchema.parse(req.body);
      const result = await AuthService.refreshToken(validated);
      return ApiResponse.success(res, result, 'Token refreshed successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  static async logout(req, res, next) {
    try {
      const refreshToken = req.body?.refreshToken;
      const userId = req.user?.id;
      const result = await AuthService.logout({ refreshToken, userId });
      return ApiResponse.success(res, result, 'Logged out successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  static async getMe(req, res, next) {
    try {
      const user = await AuthService.getProfile(req.user.id);
      return ApiResponse.success(res, { user }, 'Profile fetched successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  static async deleteAccount(req, res, next) {
    try {
      const result = await AuthService.deleteAccount(req.user.id);
      return ApiResponse.success(res, result, 'Account deleted successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}
