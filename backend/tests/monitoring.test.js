import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { HealthCheckService } from '../src/services/healthCheckService.js';
import { createApiSchema } from '../src/validators/apiValidators.js';

describe('Monitoring Engine & Health Status Tests', () => {
  test('createApiSchema validates and sets defaults for monitored API', () => {
    const parsed = createApiSchema.parse({
      name: 'Production Payment API',
      url: 'https://api.stripe.com/v1/health',
    });

    assert.equal(parsed.name, 'Production Payment API');
    assert.equal(parsed.method, 'GET');
    assert.equal(parsed.check_interval, 60);
    assert.equal(parsed.timeout, 5000);
    assert.equal(parsed.expected_status, 200);
    assert.equal(parsed.is_active, true);
  });

  test('createApiSchema rejects invalid URLs and out-of-range intervals', () => {
    const invalidUrl = createApiSchema.safeParse({
      name: 'Invalid URL Test',
      url: 'not-a-valid-url',
    });
    assert.equal(invalidUrl.success, false);

    const tooFastInterval = createApiSchema.safeParse({
      name: 'Fast Interval',
      url: 'https://example.com/api',
      check_interval: 2, // min is 10s
    });
    assert.equal(tooFastInterval.success, false);
  });

  test('deriveHealthStatus accurately classifies UP, DEGRADED, and DOWN states', () => {
    // Normal UP: Success within threshold (<1500ms)
    assert.equal(HealthCheckService.deriveHealthStatus(true, 120), 'UP');
    assert.equal(HealthCheckService.deriveHealthStatus(true, 500), 'UP');

    // DEGRADED: Success but high latency (>1500ms)
    assert.equal(HealthCheckService.deriveHealthStatus(true, 1850), 'DEGRADED');
    assert.equal(HealthCheckService.deriveHealthStatus(true, 3200), 'DEGRADED');

    // DOWN: Failure / Timeout / HTTP 500
    assert.equal(HealthCheckService.deriveHealthStatus(false, 150), 'DOWN');
    assert.equal(HealthCheckService.deriveHealthStatus(false, 5000), 'DOWN');
  });
});
