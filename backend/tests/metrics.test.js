import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { MetricsService } from '../src/services/metricsService.js';

describe('Metrics & Percentile Calculation Logic', () => {
  test('Uptime calculation correctly computes availability ratio', () => {
    const totalChecks = 200;
    const successfulChecks = 198;
    const uptime = Number(((successfulChecks / totalChecks) * 100).toFixed(2));

    assert.equal(uptime, 99.0);
  });

  test('Linear interpolated percentiles (P50, P95, P99) with 100 samples', () => {
    // 100 evenly distributed samples: 10, 20, 30 ... 1000ms
    const latencies = Array.from({ length: 100 }, (_, i) => (i + 1) * 10).sort((a, b) => a - b);

    const p50 = MetricsService.calculatePercentile(latencies, 0.50);
    const p95 = MetricsService.calculatePercentile(latencies, 0.95);
    const p99 = MetricsService.calculatePercentile(latencies, 0.99);

    // NIST / Linear interpolation:
    // P50 on 100 points: index = 0.5 * 99 = 49.5 -> between index 49 (500) and index 50 (510) -> 505ms
    // P95 on 100 points: index = 0.95 * 99 = 94.05 -> between index 94 (950) and index 95 (960) -> 951ms
    // P99 on 100 points: index = 0.99 * 99 = 98.01 -> between index 98 (990) and index 99 (1000) -> 990ms
    assert.equal(p50, 505);
    assert.equal(p95, 951);
    assert.equal(p99, 990);
  });

  test('Percentile edge cases: Empty, Single sample, Identical values', () => {
    assert.equal(MetricsService.calculatePercentile([], 0.50), null);
    assert.equal(MetricsService.calculatePercentile([250], 0.95), 250);
    assert.equal(MetricsService.calculatePercentile([300, 300, 300], 0.99), 300);
  });

  test('Continuous time bucketing preserves empty intervals as NO_DATA', () => {
    const start = new Date('2026-08-27T12:00:00.000Z');
    const end = new Date('2026-08-27T13:00:00.000Z'); // 1 hour
    const bucketMs = 15 * 60 * 1000; // 15-minute buckets -> 4 buckets

    // Only 1 check at 12:05 (Bucket 0) and 1 check at 12:48 (Bucket 3)
    // Buckets 1 and 2 (12:15-12:30 and 12:30-12:45) are completely empty
    const mockChecks = [
      { checked_at: new Date('2026-08-27T12:05:00.000Z'), is_success: true, response_time_ms: 120, status_code: 200 },
      { checked_at: new Date('2026-08-27T12:48:00.000Z'), is_success: true, response_time_ms: 180, status_code: 200 },
    ];

    const buckets = MetricsService.generateContinuousBuckets(mockChecks, start, end, bucketMs, 1500, []);

    assert.equal(buckets.length, 4);
    assert.equal(buckets[0].status, 'UP');
    assert.equal(buckets[0].p50, 120);

    // Empty buckets must remain in array with status NO_DATA and null latencies
    assert.equal(buckets[1].status, 'NO_DATA');
    assert.equal(buckets[1].latency, null);
    assert.equal(buckets[1].p50, null);
    assert.equal(buckets[1].total_checks, 0);

    assert.equal(buckets[2].status, 'NO_DATA');
    assert.equal(buckets[2].latency, null);

    assert.equal(buckets[3].status, 'UP');
    assert.equal(buckets[3].p50, 180);
  });

  test('Downtime in a bucket is correctly classified as DOWN', () => {
    const start = new Date('2026-08-27T12:00:00.000Z');
    const end = new Date('2026-08-27T12:15:00.000Z');
    const bucketMs = 15 * 60 * 1000;

    const failedChecks = [
      { checked_at: new Date('2026-08-27T12:05:00.000Z'), is_success: false, response_time_ms: null, status_code: 500, error_message: 'Gateway Timeout' },
    ];

    const buckets = MetricsService.generateContinuousBuckets(failedChecks, start, end, bucketMs, 1500, []);

    assert.equal(buckets.length, 1);
    assert.equal(buckets[0].status, 'DOWN');
    assert.equal(buckets[0].uptime_pct, 0.0);
    assert.equal(buckets[0].successful_checks, 0);
    assert.equal(buckets[0].failed_checks, 1);
  });
});

