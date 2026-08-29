import axios from 'axios';
import { performance } from 'perf_hooks';
import prisma from '../config/db.js';
import { logger } from '../utils/logger.js';
import { emailService } from './emailService.js';
import { env } from '../config/env.js';
import { isPrivateOrLocalHost } from '../validators/apiValidators.js';

export class HealthCheckService {
  /**
   * Executes a single health check for a monitored API and processes incident/alert transitions.
   */
  static async executeCheck(api) {
    const startTime = performance.now();
    let statusCode = null;
    let responseTimeMs = null;
    let isSuccess = false;
    let errorType = null;
    let errorMessage = null;

    try {
      // Runtime SSRF Protection in Production
      if (env.NODE_ENV === 'production') {
        const parsedUrl = new URL(api.url);
        if (isPrivateOrLocalHost(parsedUrl.hostname)) {
          throw new Error('SSRF_BLOCKED: Targets in private IP subnets or loopback are forbidden.');
        }
      }

      // Prepare request headers
      let requestHeaders = {
        'User-Agent': 'APIPulse-Monitor/1.0',
      };
      if (api.headers) {
        try {
          const parsedHeaders = typeof api.headers === 'string' ? JSON.parse(api.headers) : api.headers;
          if (parsedHeaders && typeof parsedHeaders === 'object') {
            requestHeaders = { ...requestHeaders, ...parsedHeaders };
          }
        } catch {
          // Keep base headers if custom headers cannot be parsed
        }
      }

      // Prepare request body for POST, PUT, PATCH, DELETE
      let requestData = undefined;
      if (api.body && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(api.method)) {
        try {
          requestData = typeof api.body === 'string' ? JSON.parse(api.body) : api.body;
          if (!requestHeaders['Content-Type'] && !requestHeaders['content-type']) {
            requestHeaders['Content-Type'] = 'application/json';
          }
        } catch {
          requestData = api.body;
        }
      }

      const response = await axios({
        method: api.method || 'GET',
        url: (api.url || '').trim(),
        timeout: api.timeout || 5000,
        headers: requestHeaders,
        data: requestData,
        maxRedirects: 3,
        validateStatus: () => true, // Don't throw for 4xx/5xx to capture HTTP status
      });

      responseTimeMs = Math.round(performance.now() - startTime);
      statusCode = response.status;

      if (statusCode === (api.expected_status || 200)) {
        isSuccess = true;
      } else {
        isSuccess = false;
        errorType = 'HTTP_ERROR';
        errorMessage = `Expected HTTP ${api.expected_status || 200}, but received ${statusCode}`;
      }
    } catch (error) {
      responseTimeMs = Math.round(performance.now() - startTime);

      if (error.code === 'ECONNABORTED' || (error.message && error.message.toLowerCase().includes('timeout'))) {
        errorType = 'TIMEOUT';
        errorMessage = `Request timed out after ${api.timeout || 5000}ms`;
      } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        errorType = 'NETWORK_ERROR';
        errorMessage = error.code === 'ENOTFOUND' ? 'DNS lookup failed / host not found' : 'Connection refused by target server';
      } else {
        errorType = 'REQUEST_ERROR';
        errorMessage = error.message || 'Unknown request error';
      }
    }

    const checkTimestamp = new Date();

    // 1. Record the monitoring check result
    const checkRecord = await prisma.monitoringCheck.create({
      data: {
        api_id: api.id,
        status_code: statusCode,
        response_time_ms: responseTimeMs,
        is_success: isSuccess,
        error_type: errorType,
        error_message: errorMessage,
        checked_at: checkTimestamp,
      },
    });

    // 2. Update MonitoredAPI last_checked_at
    await prisma.monitoredAPI.update({
      where: { id: api.id },
      data: { last_checked_at: checkTimestamp },
    });

    // 3. Process Incident & Alerting state
    await this.processIncidentState(api, isSuccess, statusCode, errorMessage, checkTimestamp);

    return {
      check: checkRecord,
      healthStatus: this.deriveHealthStatus(isSuccess, responseTimeMs, api.degraded_threshold),
    };
  }

  /**
   * Helper to derive UP / DEGRADED / DOWN health state
   */
  static deriveHealthStatus(isSuccess, responseTimeMs, degradedThreshold) {
    if (!isSuccess) return 'DOWN';
    const limit = degradedThreshold || env.DEGRADED_LATENCY_THRESHOLD_MS || 1500;
    if (responseTimeMs && responseTimeMs > limit) return 'DEGRADED';
    return 'UP';
  }

  /**
   * Evaluates consecutive failure streak and manages incident open/resolve lifecycles
   */
  static async processIncidentState(api, isSuccess, statusCode, errorMessage, checkTimestamp) {
    try {
      // Find alert configuration (or default fallback)
      const alertConfig = await prisma.alertConfig.findFirst({
        where: { api_id: api.id },
      });

      const failureThreshold = alertConfig?.failure_threshold || 3;
      const emailEnabled = alertConfig ? alertConfig.email_enabled : true;

      // Find user info for email notifications
      const user = await prisma.user.findUnique({
        where: { id: api.user_id },
        select: { email: true, name: true },
      });

      // Find any currently open incident
      const activeIncident = await prisma.incident.findFirst({
        where: {
          api_id: api.id,
          status: 'OPEN',
        },
        orderBy: { started_at: 'desc' },
      });

      if (!isSuccess) {
        // If there's already an open incident, don't create duplicate incidents or duplicate emails
        if (activeIncident) {
          return;
        }

        // Fetch the most recent checks to check if the consecutive failure threshold is reached
        const recentChecks = await prisma.monitoringCheck.findMany({
          where: { api_id: api.id },
          orderBy: { checked_at: 'desc' },
          take: failureThreshold,
        });

        const isConsecutiveFailure =
          recentChecks.length >= failureThreshold &&
          recentChecks.every((check) => check.is_success === false);

        if (isConsecutiveFailure) {
          const firstFailureInStreak = recentChecks[recentChecks.length - 1];
          const incidentStartedAt = firstFailureInStreak?.checked_at || checkTimestamp;

          const newIncident = await prisma.incident.create({
            data: {
              api_id: api.id,
              status: 'OPEN',
              started_at: incidentStartedAt,
              reason: errorMessage || `Consecutive failures threshold (${failureThreshold}) reached`,
            },
          });

          logger.warn({ apiId: api.id, incidentId: newIncident.id }, '?? Incident OPENED for monitored API.');

          if (emailEnabled && user?.email) {
            await emailService.sendIncidentAlert({
              userEmail: user.email,
              apiName: api.name,
              apiUrl: api.url,
              statusCode,
              reason: errorMessage,
              startedAt: incidentStartedAt,
            });
          }
        }
      } else {
        // Successful check: Check if an open incident needs resolution
        if (activeIncident) {
          const resolvedAt = checkTimestamp;
          const downtimeMinutes = Math.max(
            1,
            Math.round((resolvedAt.getTime() - new Date(activeIncident.started_at).getTime()) / (1000 * 60))
          );

          await prisma.incident.update({
            where: { id: activeIncident.id },
            data: {
              status: 'RESOLVED',
              resolved_at: resolvedAt,
            },
          });

          logger.info({ apiId: api.id, incidentId: activeIncident.id, downtimeMinutes }, '? Incident RESOLVED for monitored API.');

          if (emailEnabled && user?.email) {
            await emailService.sendRecoveryAlert({
              userEmail: user.email,
              apiName: api.name,
              apiUrl: api.url,
              startedAt: activeIncident.started_at,
              resolvedAt,
              downtimeMinutes,
            });
          }
        }
      }
    } catch (err) {
      logger.error({ err: err.message, apiId: api.id }, 'Error processing incident state.');
    }
  }
}
