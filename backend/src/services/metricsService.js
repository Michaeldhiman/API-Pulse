import prisma from '../config/db.js';
import { env } from '../config/env.js';

export class MetricsService {
  static async getDashboardSummary(userId) {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Parallelize all independent dashboard queries concurrently in a single Promise.all
    const [apis, total24hChecks, success24hChecks, recentIncidents] = await Promise.all([
      prisma.monitoredAPI.findMany({
        where: { user_id: userId },
        include: {
          checks: {
            orderBy: { checked_at: 'desc' },
            take: 1,
          },
          incidents: {
            where: { status: 'OPEN' },
          },
        },
      }),
      prisma.monitoringCheck.count({
        where: {
          api: { user_id: userId },
          checked_at: { gte: twentyFourHoursAgo },
        },
      }),
      prisma.monitoringCheck.count({
        where: {
          api: { user_id: userId },
          checked_at: { gte: twentyFourHoursAgo },
          is_success: true,
        },
      }),
      prisma.incident.findMany({
        where: {
          api: { user_id: userId },
        },
        include: {
          api: {
            select: { id: true, name: true, url: true },
          },
        },
        orderBy: { started_at: 'desc' },
        take: 5,
      }),
    ]);

    const totalApis = apis.length;
    let upCount = 0;
    let degradedCount = 0;
    let downCount = 0;
    let pendingCount = 0;
    let activeIncidentsCount = 0;
    let totalLatency = 0;
    let latencyChecksCount = 0;

    apis.forEach((api) => {
      if (api.incidents.length > 0) {
        activeIncidentsCount += api.incidents.length;
      }

      const latestCheck = api.checks[0];
      const degradedLimit = api.degraded_threshold || env.DEGRADED_LATENCY_THRESHOLD_MS || 1500;
      if (!latestCheck) {
        pendingCount++;
      } else if (!latestCheck.is_success) {
        downCount++;
      } else if (latestCheck.response_time_ms && latestCheck.response_time_ms > degradedLimit) {
        degradedCount++;
        totalLatency += latestCheck.response_time_ms;
        latencyChecksCount++;
      } else {
        upCount++;
        if (latestCheck.response_time_ms) {
          totalLatency += latestCheck.response_time_ms;
          latencyChecksCount++;
        }
      }
    });

    const avgResponseTime = latencyChecksCount > 0 ? Math.round(totalLatency / latencyChecksCount) : 0;
    const overallUptime24h = total24hChecks > 0 ? Number(((success24hChecks / total24hChecks) * 100).toFixed(2)) : 100.0;

    // Format incidents with duration
    const formattedIncidents = recentIncidents.map((inc) => {
      const endTime = inc.resolved_at ? new Date(inc.resolved_at) : new Date();
      const durationMin = Math.max(1, Math.round((endTime.getTime() - new Date(inc.started_at).getTime()) / (1000 * 60)));
      return {
        ...inc,
        duration_minutes: durationMin,
      };
    });

    return {
      total_apis: totalApis,
      up_count: upCount,
      degraded_count: degradedCount,
      down_count: downCount,
      pending_count: pendingCount,
      active_incidents: activeIncidentsCount,
      overall_uptime_24h: overallUptime24h,
      avg_response_time_ms: avgResponseTime,
      recent_incidents: formattedIncidents,
    };
  }

  /**
   * Calculates linear interpolated percentile (NIST / Excel PERCENTILE.INC method).
   * index = p * (N - 1)
   * value = values[lower] + fraction * (values[upper] - values[lower])
   */
  static calculatePercentile(sortedValues, percentile) {
    if (!sortedValues || sortedValues.length === 0) return null;
    if (sortedValues.length === 1) return sortedValues[0];
    if (percentile <= 0) return sortedValues[0];
    if (percentile >= 1) return sortedValues[sortedValues.length - 1];

    const index = percentile * (sortedValues.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const fraction = index - lower;

    if (lower === upper) return sortedValues[lower];
    return Math.round(sortedValues[lower] + fraction * (sortedValues[upper] - sortedValues[lower]));
  }

  static async getApiMetrics(userId, apiId, timeframe = '24h') {
    // Validate ownership
    const api = await prisma.monitoredAPI.findFirst({
      where: { id: apiId, user_id: userId },
    });

    if (!api) {
      const error = new Error('Monitored API not found or access denied.');
      error.statusCode = 404;
      error.code = 'API_NOT_FOUND';
      throw error;
    }

    const TIMEFRAME_CONFIG = {
      '1h': { durationMs: 1 * 60 * 60 * 1000, bucketMs: 1 * 60 * 1000, label: 'Last 1 hour' }, // 60 1-min buckets
      '6h': { durationMs: 6 * 60 * 60 * 1000, bucketMs: 5 * 60 * 1000, label: 'Last 6 hours' }, // 72 5-min buckets
      '24h': { durationMs: 24 * 60 * 60 * 1000, bucketMs: 15 * 60 * 1000, label: 'Last 24 hours' }, // 96 15-min buckets
      '7d': { durationMs: 7 * 24 * 60 * 60 * 1000, bucketMs: 2 * 60 * 60 * 1000, label: 'Last 7 days' }, // 84 2-hour buckets
      '30d': { durationMs: 30 * 24 * 60 * 60 * 1000, bucketMs: 12 * 60 * 60 * 1000, label: 'Last 30 days' }, // 60 12-hour buckets
    };

    const config = TIMEFRAME_CONFIG[timeframe] || TIMEFRAME_CONFIG['24h'];
    const now = new Date();
    const timeframeStart = new Date(now.getTime() - config.durationMs);

    // Concurrently fetch checks & incidents for the active timeframe in 1 round-trip
    const [checks, timeframeIncidents] = await Promise.all([
      prisma.monitoringCheck.findMany({
        where: {
          api_id: apiId,
          checked_at: { gte: timeframeStart },
        },
        orderBy: { checked_at: 'asc' },
      }),
      prisma.incident.findMany({
        where: {
          api_id: apiId,
          started_at: { gte: timeframeStart },
        },
        orderBy: { started_at: 'asc' },
      }),
    ]);

    // Calculate timeframe uptime directly from in-memory checks dataset (0 extra SQL queries)
    let totalChecksInRange = checks.length;
    let successChecksInRange = 0;
    for (const c of checks) {
      if (c.is_success) successChecksInRange++;
    }
    const currentRangeUptime = totalChecksInRange > 0
      ? Number(((successChecksInRange / totalChecksInRange) * 100).toFixed(2))
      : 100.0;

    const successfulChecks = checks.filter((c) => c.is_success && c.response_time_ms !== null);
    const latencies = successfulChecks.map((c) => c.response_time_ms).sort((a, b) => a - b);

    let avgLatency = 0;
    let minLatency = 0;
    let maxLatency = 0;
    let p50Latency = null;
    let p95Latency = null;
    let p99Latency = null;

    if (latencies.length > 0) {
      minLatency = latencies[0];
      maxLatency = latencies[latencies.length - 1];
      const sum = latencies.reduce((acc, curr) => acc + curr, 0);
      avgLatency = Math.round(sum / latencies.length);

      p50Latency = MetricsService.calculatePercentile(latencies, 0.50);
      p95Latency = MetricsService.calculatePercentile(latencies, 0.95);
      p99Latency = MetricsService.calculatePercentile(latencies, 0.99);
    }

    const degradedThreshold = api.degraded_threshold || 1500;

    // Build continuous fixed-width time buckets (never skipping empty slots)
    const buckets = MetricsService.generateContinuousBuckets(
      checks,
      timeframeStart,
      now,
      config.bucketMs,
      degradedThreshold,
      timeframeIncidents
    );

    return {
      api_id: apiId,
      timeframe,
      range: {
        start: timeframeStart.toISOString(),
        end: now.toISOString(),
        start_epoch: timeframeStart.getTime(),
        end_epoch: now.getTime(),
        label: config.label,
        duration_hours: config.durationMs / (1000 * 60 * 60),
      },
      degraded_threshold: degradedThreshold,
      summary: {
        p50_ms: p50Latency,
        avg_ms: avgLatency,
        p95_ms: p95Latency,
        p99_ms: p99Latency,
        min_ms: minLatency,
        max_ms: maxLatency,
        uptime_pct: currentRangeUptime,
        total_checks: checks.length,
        successful_checks: successfulChecks.length,
        failed_checks: checks.length - successfulChecks.length,
        has_sufficient_data: latencies.length >= 20,
        sample_count: latencies.length,
      },
      uptime: {
        current: currentRangeUptime,
        [timeframe]: currentRangeUptime,
        '24h': currentRangeUptime,
      },
      latency: {
        min: minLatency,
        max: maxLatency,
        avg: avgLatency,
        p50: p50Latency,
        p95: p95Latency,
        p99: p99Latency,
      },
      total_checks: checks.length,
      successful_checks: successfulChecks.length,
      failed_checks: checks.length - successfulChecks.length,
      buckets,
      chart_data: buckets, // Alias for backward compatibility
      timeframe_incidents: timeframeIncidents,
    };
  }

  /**
   * Generates continuous deterministic fixed-width time buckets spanning [timeframeStart, timeframeEnd].
   * Inactive periods are preserved as NO_DATA buckets with null latency to maintain true temporal geometry.
   */
  static generateContinuousBuckets(checks, timeframeStart, timeframeEnd, bucketMs, degradedThreshold, incidents = []) {
    const buckets = [];
    const startMs = timeframeStart.getTime();
    const endMs = timeframeEnd.getTime();
    const totalBuckets = Math.max(1, Math.ceil((endMs - startMs) / bucketMs));

    for (let i = 0; i < totalBuckets; i++) {
      const bStartMs = startMs + i * bucketMs;
      const bEndMs = Math.min(bStartMs + bucketMs, endMs);
      const bStartDate = new Date(bStartMs);
      const bEndDate = new Date(bEndMs);

      // Filter checks belonging strictly to this time bucket
      const bucketChecks = checks.filter((c) => {
        const t = new Date(c.checked_at).getTime();
        return t >= bStartMs && t < bEndMs;
      });

      // Match incidents active during this bucket interval
      const matchingIncident = incidents.find((inc) => {
        const incStart = new Date(inc.started_at).getTime();
        const incEnd = inc.resolved_at ? new Date(inc.resolved_at).getTime() : Date.now();
        return (incStart >= bStartMs && incStart <= bEndMs) || (incStart <= bStartMs && incEnd >= bStartMs);
      });

      // Empty Bucket (No monitoring checks recorded in this window)
      if (bucketChecks.length === 0) {
        buckets.push({
          bucket_start: bStartDate.toISOString(),
          bucket_end: bEndDate.toISOString(),
          timestamp: bStartDate.toISOString(),
          time_epoch: bStartMs,
          p50: null,
          p95: null,
          p99: null,
          avg: null,
          min: null,
          max: null,
          latency: null,
          total_checks: 0,
          successful_checks: 0,
          failed_checks: 0,
          uptime_pct: null,
          status: 'NO_DATA',
          is_aggregated: true,
          incident: matchingIncident
            ? {
                id: matchingIncident.id,
                status: matchingIncident.status,
                reason: matchingIncident.reason,
              }
            : null,
        });
        continue;
      }

      const successful = bucketChecks.filter((c) => c.is_success && c.response_time_ms !== null);
      const failed = bucketChecks.filter((c) => !c.is_success);
      const latencies = successful.map((c) => c.response_time_ms).sort((a, b) => a - b);

      const avgLat = latencies.length > 0 ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : null;
      const minLat = latencies.length > 0 ? latencies[0] : null;
      const maxLat = latencies.length > 0 ? latencies[latencies.length - 1] : null;
      const p50Lat = MetricsService.calculatePercentile(latencies, 0.50);
      const p95Lat = MetricsService.calculatePercentile(latencies, 0.95);
      const p99Lat = MetricsService.calculatePercentile(latencies, 0.99);

      const uptimePct = Number(((successful.length / bucketChecks.length) * 100).toFixed(1));

      // Determine bucket operational status
      let status = 'UP';
      if (successful.length === 0) {
        status = 'DOWN';
      } else if (uptimePct < 99 || (p95Lat && p95Lat > degradedThreshold) || (avgLat && avgLat > degradedThreshold)) {
        status = uptimePct < 90 ? 'DOWN' : 'DEGRADED';
      }

      buckets.push({
        bucket_start: bStartDate.toISOString(),
        bucket_end: bEndDate.toISOString(),
        timestamp: bStartDate.toISOString(),
        time_epoch: bStartMs,
        p50: p50Lat,
        p95: p95Lat,
        p99: p99Lat,
        avg: avgLat,
        min: minLat,
        max: maxLat,
        latency: p50Lat ?? avgLat ?? null,
        total_checks: bucketChecks.length,
        successful_checks: successful.length,
        failed_checks: failed.length,
        uptime_pct: uptimePct,
        status_code: bucketChecks[bucketChecks.length - 1]?.status_code || (successful.length > 0 ? 200 : 500),
        status,
        is_aggregated: true,
        error_message: failed[0]?.error_message || null,
        incident: matchingIncident
          ? {
              id: matchingIncident.id,
              status: matchingIncident.status,
              reason: matchingIncident.reason,
            }
          : null,
      });
    }

    return buckets;
  }

  static async getApiChecks(userId, apiId, query = {}) {
    const api = await prisma.monitoredAPI.findFirst({
      where: { id: apiId, user_id: userId },
    });

    if (!api) {
      const error = new Error('Monitored API not found or access denied.');
      error.statusCode = 404;
      error.code = 'API_NOT_FOUND';
      throw error;
    }

    const page = Math.max(1, parseInt(query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(query.limit || '20', 10)));
    const skip = (page - 1) * limit;

    const whereClause = { api_id: apiId };
    if (query.status === 'SUCCESS') whereClause.is_success = true;
    if (query.status === 'FAILURE') whereClause.is_success = false;

    const [total, checks] = await Promise.all([
      prisma.monitoringCheck.count({ where: whereClause }),
      prisma.monitoringCheck.findMany({
        where: whereClause,
        orderBy: { checked_at: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return {
      checks,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getApiIncidents(userId, apiId) {
    const api = await prisma.monitoredAPI.findFirst({
      where: { id: apiId, user_id: userId },
    });

    if (!api) {
      const error = new Error('Monitored API not found or access denied.');
      error.statusCode = 404;
      error.code = 'API_NOT_FOUND';
      throw error;
    }

    const incidents = await prisma.incident.findMany({
      where: { api_id: apiId },
      orderBy: { started_at: 'desc' },
    });

    const formattedIncidents = incidents.map((inc) => {
      const endTime = inc.resolved_at ? new Date(inc.resolved_at) : new Date();
      const durationMin = Math.max(1, Math.round((endTime.getTime() - new Date(inc.started_at).getTime()) / (1000 * 60)));
      return {
        ...inc,
        duration_minutes: durationMin,
      };
    });

    return formattedIncidents;
  }
}
