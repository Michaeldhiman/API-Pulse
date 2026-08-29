import prisma from '../config/db.js';
import { HealthCheckService } from './healthCheckService.js';
import { env } from '../config/env.js';

export class ApiService {
  static async createApi(userId, data) {
    const {
      name,
      url,
      method = 'GET',
      check_interval = 60,
      timeout = 5000,
      expected_status = 200,
      degraded_threshold = 1500,
      headers = null,
      body = null,
      is_active = true,
      failure_threshold = 3,
      email_enabled = true,
    } = data;

    const api = await prisma.monitoredAPI.create({
      data: {
        user_id: userId,
        name,
        url,
        method,
        check_interval,
        timeout,
        expected_status,
        degraded_threshold,
        headers: headers || undefined,
        body: body || null,
        is_active,
        alert_configs: {
          create: {
            user_id: userId,
            failure_threshold,
            email_enabled,
          },
        },
      },
      include: {
        alert_configs: true,
      },
    });

    return api;
  }

  static async getApis(userId, query = {}) {
    const { search, status, sortBy = 'created_at', sortOrder = 'desc' } = query;

    const whereClause = {
      user_id: userId,
    };

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { url: { contains: search, mode: 'insensitive' } },
      ];
    }

    const apis = await prisma.monitoredAPI.findMany({
      where: whereClause,
      include: {
        alert_configs: true,
        checks: {
          orderBy: { checked_at: 'desc' },
          take: 1,
        },
        incidents: {
          where: { status: 'OPEN' },
          take: 1,
        },
      },
      orderBy: {
        [sortBy === 'name' ? 'name' : 'created_at']: sortOrder === 'asc' ? 'asc' : 'desc',
      },
    });

    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const apiIds = apis.map((a) => a.id);

    // Batch calculate 24h uptime for ALL APIs in 1 single database query (eliminates N+1 query overhead)
    const allCheckStats24h = apiIds.length > 0
      ? await prisma.monitoringCheck.groupBy({
          by: ['api_id', 'is_success'],
          where: {
            api_id: { in: apiIds },
            checked_at: { gte: twentyFourHoursAgo },
          },
          _count: {
            _all: true,
          },
        })
      : [];

    const statsMap = new Map();
    for (const stat of allCheckStats24h) {
      if (!statsMap.has(stat.api_id)) {
        statsMap.set(stat.api_id, { total: 0, success: 0 });
      }
      const entry = statsMap.get(stat.api_id);
      entry.total += stat._count._all;
      if (stat.is_success) {
        entry.success += stat._count._all;
      }
    }

    const enhancedApis = apis.map((api) => {
      const latestCheck = api.checks[0] || null;
      let currentStatus = 'PENDING';
      const degradedLimit = api.degraded_threshold || env.DEGRADED_LATENCY_THRESHOLD_MS || 1500;

      if (latestCheck) {
        if (!latestCheck.is_success) {
          currentStatus = 'DOWN';
        } else if (latestCheck.response_time_ms && latestCheck.response_time_ms > degradedLimit) {
          currentStatus = 'DEGRADED';
        } else {
          currentStatus = 'UP';
        }
      }

      const stat = statsMap.get(api.id);
      const total24h = stat ? stat.total : 0;
      const success24h = stat ? stat.success : 0;
      const uptime24h = total24h > 0 ? Number(((success24h / total24h) * 100).toFixed(2)) : 100.0;

      return {
        id: api.id,
        name: api.name,
        url: api.url,
        method: api.method,
        check_interval: api.check_interval,
        timeout: api.timeout,
        expected_status: api.expected_status,
        degraded_threshold: api.degraded_threshold || 1500,
        headers: api.headers || null,
        body: api.body || null,
        is_active: api.is_active,
        last_checked_at: api.last_checked_at,
        created_at: api.created_at,
        current_status: currentStatus,
        latest_latency: latestCheck ? latestCheck.response_time_ms : null,
        latest_status_code: latestCheck ? latestCheck.status_code : null,
        uptime_24h: uptime24h,
        has_active_incident: api.incidents.length > 0,
        active_incident: api.incidents[0] || null,
        alert_config: api.alert_configs[0] || { failure_threshold: 3, email_enabled: true },
      };
    });

    if (status && status !== 'ALL') {
      return enhancedApis.filter((api) => api.current_status === status);
    }

    return enhancedApis;
  }

  static async getApiById(userId, apiId) {
    const api = await prisma.monitoredAPI.findFirst({
      where: {
        id: apiId,
        user_id: userId,
      },
      include: {
        alert_configs: true,
        checks: {
          orderBy: { checked_at: 'desc' },
          take: 1,
        },
        incidents: {
          where: { status: 'OPEN' },
          take: 1,
        },
      },
    });

    if (!api) {
      const error = new Error('Monitored API not found or access denied.');
      error.statusCode = 404;
      error.code = 'API_NOT_FOUND';
      throw error;
    }

    const latestCheck = api.checks[0] || null;
    let currentStatus = 'PENDING';
    const degradedLimit = api.degraded_threshold || env.DEGRADED_LATENCY_THRESHOLD_MS || 1500;

    if (latestCheck) {
      if (!latestCheck.is_success) {
        currentStatus = 'DOWN';
      } else if (latestCheck.response_time_ms && latestCheck.response_time_ms > degradedLimit) {
        currentStatus = 'DEGRADED';
      } else {
        currentStatus = 'UP';
      }
    }

    return {
      ...api,
      current_status: currentStatus,
      latest_check: latestCheck,
      alert_config: api.alert_configs[0] || { failure_threshold: 3, email_enabled: true },
      active_incident: api.incidents[0] || null,
    };
  }

  static async updateApi(userId, apiId, data) {
    const existing = await prisma.monitoredAPI.findFirst({
      where: { id: apiId, user_id: userId },
    });

    if (!existing) {
      const error = new Error('Monitored API not found or access denied.');
      error.statusCode = 404;
      error.code = 'API_NOT_FOUND';
      throw error;
    }

    const { failure_threshold, email_enabled, ...apiData } = data;

    const updated = await prisma.monitoredAPI.update({
      where: { id: apiId },
      data: apiData,
      include: { alert_configs: true },
    });

    if (failure_threshold !== undefined || email_enabled !== undefined) {
      await prisma.alertConfig.upsert({
        where: {
          user_id_api_id: {
            user_id: userId,
            api_id: apiId,
          },
        },
        create: {
          user_id: userId,
          api_id: apiId,
          failure_threshold: failure_threshold ?? 3,
          email_enabled: email_enabled ?? true,
        },
        update: {
          ...(failure_threshold !== undefined && { failure_threshold }),
          ...(email_enabled !== undefined && { email_enabled }),
        },
      });
    }

    return updated;
  }

  static async deleteApi(userId, apiId) {
    const existing = await prisma.monitoredAPI.findFirst({
      where: { id: apiId, user_id: userId },
    });

    if (!existing) {
      const error = new Error('Monitored API not found or access denied.');
      error.statusCode = 404;
      error.code = 'API_NOT_FOUND';
      throw error;
    }

    await prisma.monitoredAPI.delete({
      where: { id: apiId },
    });

    return { id: apiId };
  }

  static async triggerManualCheck(userId, apiId) {
    const api = await prisma.monitoredAPI.findFirst({
      where: { id: apiId, user_id: userId },
      include: { alert_configs: true },
    });

    if (!api) {
      const error = new Error('Monitored API not found or access denied.');
      error.statusCode = 404;
      error.code = 'API_NOT_FOUND';
      throw error;
    }

    // 5-second debounce window per API to prevent outbound flooding
    if (api.last_checked_at) {
      const elapsedMs = Date.now() - new Date(api.last_checked_at).getTime();
      const COOLDOWN_MS = 5000;
      if (elapsedMs < COOLDOWN_MS) {
        const remainingSeconds = Math.ceil((COOLDOWN_MS - elapsedMs) / 1000);
        const error = new Error(`Rate limit exceeded: Please wait ${remainingSeconds}s before triggering another manual ping on this endpoint.`);
        error.statusCode = 429;
        error.code = 'MANUAL_CHECK_RATE_LIMITED';
        throw error;
      }
    }

    return await HealthCheckService.executeCheck(api);
  }

  static async updateAlertConfig(userId, apiId, data) {
    const api = await prisma.monitoredAPI.findFirst({
      where: { id: apiId, user_id: userId },
    });

    if (!api) {
      const error = new Error('Monitored API not found or access denied.');
      error.statusCode = 404;
      error.code = 'API_NOT_FOUND';
      throw error;
    }

    const config = await prisma.alertConfig.upsert({
      where: {
        user_id_api_id: {
          user_id: userId,
          api_id: apiId,
        },
      },
      create: {
        user_id: userId,
        api_id: apiId,
        failure_threshold: data.failure_threshold ?? 3,
        email_enabled: data.email_enabled ?? true,
      },
      update: {
        ...(data.failure_threshold !== undefined && { failure_threshold: data.failure_threshold }),
        ...(data.email_enabled !== undefined && { email_enabled: data.email_enabled }),
      },
    });

    return config;
  }
}
