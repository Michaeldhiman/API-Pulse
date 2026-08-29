import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
} from '../utils/token.js';
import { emailService } from './emailService.js';
import { logger } from '../utils/logger.js';

export class AuthService {
  static async register({ name, email, password }) {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      const error = new Error('An account with this email already exists.');
      error.statusCode = 409;
      error.code = 'EMAIL_ALREADY_IN_USE';
      throw error;
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password_hash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        created_at: true,
      },
    });

    const accessToken = generateAccessToken({ userId: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email });

    // Store refresh token hash in DB with 7-day expiration
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        user_id: user.id,
        token_hash: hashToken(refreshToken),
        expires_at: expiresAt,
      },
    });

    logger.info({ userId: user.id }, 'New user registered with dual-token session.');

    // Asynchronously dispatch welcome greeting email without blocking the signup HTTP response
    emailService.sendWelcomeEmail({
      userEmail: user.email,
      userName: user.name,
    }).catch((err) => {
      logger.warn({ err: err.message, userId: user.id }, 'Failed to dispatch welcome registration email.');
    });

    return {
      user,
      accessToken,
      refreshToken,
      token: accessToken, // Backward compatibility
    };
  }

  static async login({ email, password }) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      error.code = 'INVALID_CREDENTIALS';
      throw error;
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      error.code = 'INVALID_CREDENTIALS';
      throw error;
    }

    const accessToken = generateAccessToken({ userId: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email });

    // Store refresh token hash in DB
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        user_id: user.id,
        token_hash: hashToken(refreshToken),
        expires_at: expiresAt,
      },
    });

    logger.info({ userId: user.id }, 'User logged in with dual-token session.');

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at,
      },
      accessToken,
      refreshToken,
      token: accessToken, // Backward compatibility
    };
  }

  /**
   * Refreshes access token and rotates refresh token
   */
  static async refreshToken({ refreshToken }) {
    if (!refreshToken) {
      const error = new Error('Refresh token is required.');
      error.statusCode = 400;
      error.code = 'REFRESH_TOKEN_REQUIRED';
      throw error;
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      const error = new Error('Invalid or expired refresh token.');
      error.statusCode = 401;
      error.code = 'INVALID_REFRESH_TOKEN';
      throw error;
    }

    const tokenHash = hashToken(refreshToken);
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { token_hash: tokenHash },
      include: { user: true },
    });

    if (!tokenRecord || tokenRecord.revoked || new Date() > new Date(tokenRecord.expires_at)) {
      const error = new Error('Refresh token has been revoked or expired.');
      error.statusCode = 401;
      error.code = 'REVOKED_REFRESH_TOKEN';
      throw error;
    }

    // 1. Revoke the used refresh token (Rotation Security)
    await prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { revoked: true },
    });

    // 2. Issue new Access and Refresh tokens
    const newAccessToken = generateAccessToken({
      userId: tokenRecord.user.id,
      email: tokenRecord.user.email,
    });
    const newRefreshToken = generateRefreshToken({
      userId: tokenRecord.user.id,
      email: tokenRecord.user.email,
    });

    const newExpiresAt = new Date();
    newExpiresAt.setDate(newExpiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        user_id: tokenRecord.user.id,
        token_hash: hashToken(newRefreshToken),
        expires_at: newExpiresAt,
      },
    });

    logger.info({ userId: tokenRecord.user.id }, 'Session refreshed with token rotation.');

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      token: newAccessToken,
      user: {
        id: tokenRecord.user.id,
        name: tokenRecord.user.name,
        email: tokenRecord.user.email,
        created_at: tokenRecord.user.created_at,
      },
    };
  }

  /**
   * Clean logout by revoking the refresh token in database
   */
  static async logout({ refreshToken, userId }) {
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await prisma.refreshToken.updateMany({
        where: { token_hash: tokenHash },
        data: { revoked: true },
      });
    } else if (userId) {
      // If user logs out of all devices
      await prisma.refreshToken.updateMany({
        where: { user_id: userId, revoked: false },
        data: { revoked: true },
      });
    }

    logger.info({ userId }, 'User session revoked successfully.');
    return { success: true, message: 'Logged out successfully.' };
  }

  /**
   * Permanently deletes user account and cascades all monitored APIs, checks, incidents, and tokens
   */
  static async deleteAccount(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    // Cascade deletes all monitored_apis, monitoring_checks, incidents, alert_configs, and refresh_tokens
    await prisma.user.delete({
      where: { id: userId },
    });

    logger.warn({ userId, email: user.email }, 'User account permanently deleted.');
    return { success: true, message: 'Account deleted successfully.' };
  }

  static async getProfile(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        created_at: true,
      },
    });

    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    return user;
  }
}

