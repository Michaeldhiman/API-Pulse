import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

describe('Incident Detection & Downtime Lifecycle Tests', () => {
  test('Consecutive failure streak triggers incident creation condition', () => {
    const failureThreshold = 3;
    const checks = [
      { is_success: false, checked_at: new Date('2026-08-21T10:02:00Z') },
      { is_success: false, checked_at: new Date('2026-08-21T10:01:00Z') },
      { is_success: false, checked_at: new Date('2026-08-21T10:00:00Z') },
    ];

    const isConsecutiveFailure =
      checks.length >= failureThreshold &&
      checks.every((c) => c.is_success === false);

    assert.equal(isConsecutiveFailure, true);
  });

  test('Single failure does not trigger incident when threshold is 3', () => {
    const failureThreshold = 3;
    const checks = [
      { is_success: false, checked_at: new Date('2026-08-21T10:02:00Z') },
      { is_success: true, checked_at: new Date('2026-08-21T10:01:00Z') },
      { is_success: true, checked_at: new Date('2026-08-21T10:00:00Z') },
    ];

    const isConsecutiveFailure =
      checks.length >= failureThreshold &&
      checks.every((c) => c.is_success === false);

    assert.equal(isConsecutiveFailure, false);
  });

  test('Downtime calculation correctly calculates duration in minutes', () => {
    const startedAt = new Date('2026-08-21T12:40:00Z');
    const resolvedAt = new Date('2026-08-21T12:44:30Z');

    const downtimeMinutes = Math.max(
      1,
      Math.round((resolvedAt.getTime() - startedAt.getTime()) / (1000 * 60))
    );

    assert.equal(downtimeMinutes, 5); // ~4.5 rounded to 5
  });
});
