import { ZodError } from 'zod';
import { logger } from '../utils/logger.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const errorHandler = (err, req, res, next) => {
  logger.error({
    err: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
  }, 'Unhandled Error caught in middleware');

  // Handle Zod Validation Errors
  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return ApiResponse.error(res, 'Validation failed', 400, 'VALIDATION_ERROR', formattedErrors);
  }

  // Handle Prisma Known Errors
  if (err.code === 'P2002') {
    return ApiResponse.error(res, 'A record with this unique field already exists.', 409, 'DUPLICATE_RESOURCE');
  }

  if (err.code === 'P2025') {
    return ApiResponse.error(res, 'Resource not found.', 404, 'RESOURCE_NOT_FOUND');
  }

  // Handle JWT Errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return ApiResponse.error(res, 'Invalid or expired authentication token.', 401, 'UNAUTHORIZED');
  }

  // Custom App Errors
  if (err.statusCode) {
    return ApiResponse.error(res, err.message, err.statusCode, err.code || 'APP_ERROR');
  }

  // Generic fallback
  return ApiResponse.error(res, 'Internal server error', 500, 'INTERNAL_SERVER_ERROR');
};
