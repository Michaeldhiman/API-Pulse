import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import {
  generateToken,
  verifyToken,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
} from '../src/utils/token.js';
import { registerSchema, loginSchema } from '../src/validators/authValidators.js';

describe('Authentication & Security Unit Tests', () => {
  test('bcrypt hashes passwords securely and verifies them correctly', async () => {
    const rawPassword = 'SecurePassword123!';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(rawPassword, salt);

    assert.notEqual(rawPassword, hash, 'Password must not be stored in plaintext');
    assert.match(hash, /^\$2[abxy]\$\d{2}\$/, 'Hash must be valid bcrypt format');

    const isValid = await bcrypt.compare(rawPassword, hash);
    assert.equal(isValid, true, 'Valid password must match hash');

    const isInvalid = await bcrypt.compare('WrongPassword', hash);
    assert.equal(isInvalid, false, 'Invalid password must not match hash');
  });

  test('JWT generates and verifies user token payloads correctly', () => {
    const payload = { userId: '123e4567-e89b-12d3-a456-426614174000', email: 'dev@example.com' };
    const token = generateToken(payload);

    assert.ok(token, 'Token must be generated');
    assert.equal(typeof token, 'string');

    const decoded = verifyToken(token);
    assert.equal(decoded.userId, payload.userId);
    assert.equal(decoded.email, payload.email);
    assert.ok(decoded.exp, 'Token must have expiration timestamp');
  });

  test('Dual JWT generates and verifies Access and Refresh tokens with hashing', () => {
    const payload = { userId: '123e4567-e89b-12d3-a456-426614174000', email: 'dev@example.com' };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    const decodedAccess = verifyAccessToken(accessToken);
    assert.equal(decodedAccess.userId, payload.userId);

    const decodedRefresh = verifyRefreshToken(refreshToken);
    assert.equal(decodedRefresh.userId, payload.userId);

    const tokenHash = hashToken(refreshToken);
    assert.equal(typeof tokenHash, 'string');
    assert.equal(tokenHash.length, 64, 'SHA-256 hash must be 64 hex characters');
  });

  test('Zod register schema validates inputs and rejects invalid emails/short passwords', () => {
    const valid = registerSchema.safeParse({
      name: 'Alice Developer',
      email: 'ALICE@EXAMPLE.COM',
      password: 'mypassword123',
    });
    assert.equal(valid.success, true);
    assert.equal(valid.data.email, 'alice@example.com', 'Email should be lowercase');

    const invalidEmail = registerSchema.safeParse({
      name: 'Alice',
      email: 'not-an-email',
      password: 'mypassword123',
    });
    assert.equal(invalidEmail.success, false);

    const shortPassword = registerSchema.safeParse({
      name: 'Alice',
      email: 'alice@example.com',
      password: '123',
    });
    assert.equal(shortPassword.success, false);
  });

  test('sendWelcomeEmail generates and dispatches welcome email successfully', async () => {
    const { emailService } = await import('../src/services/emailService.js');
    
    // Save original transporter state
    const originalTransporter = emailService.transporter;
    const originalConfigured = emailService.isConfigured;

    let dispatchedMail = null;
    // Mock transporter for unit test so real outbound emails aren't sent to dummy addresses
    emailService.transporter = {
      sendMail: async (mailOptions) => {
        dispatchedMail = mailOptions;
        return { messageId: 'mock-test-message-id' };
      },
    };
    emailService.isConfigured = true;

    try {
      const result = await emailService.sendWelcomeEmail({
        userEmail: 'testuser@example.com',
        userName: 'Alex Developer',
      });

      assert.equal(result, true, 'Welcome email must return success status');
      assert.ok(dispatchedMail, 'Mail must be dispatched via transporter');
      assert.equal(dispatchedMail.to, 'testuser@example.com');
      assert.match(dispatchedMail.subject, /Welcome to API Pulse/);
      assert.match(dispatchedMail.html, /Alex Developer/);
      assert.match(dispatchedMail.html, /Open Dashboard/);
    } finally {
      // Restore original transporter
      emailService.transporter = originalTransporter;
      emailService.isConfigured = originalConfigured;
    }
  });
});
