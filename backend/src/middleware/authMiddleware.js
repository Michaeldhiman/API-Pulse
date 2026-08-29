import { verifyToken } from '../utils/token.js';
import { ApiResponse } from '../utils/apiResponse.js';
import prisma from '../config/db.js';

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ApiResponse.error(res, 'Authentication token required.', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    if (!decoded || !decoded.userId) {
      return ApiResponse.error(res, 'Invalid authentication token.', 401, 'UNAUTHORIZED');
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, name: true, email: true, created_at: true },
    });

    if (!user) {
      return ApiResponse.error(res, 'User no longer exists.', 401, 'UNAUTHORIZED');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.error(res, 'Token has expired. Please log in again.', 401, 'TOKEN_EXPIRED');
    }
    return ApiResponse.error(res, 'Invalid authentication token.', 401, 'UNAUTHORIZED');
  }
};
