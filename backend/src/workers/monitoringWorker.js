import cron from 'node-cron';
import prisma from '../config/db.js';
import { HealthCheckService } from '../services/healthCheckService.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

let isRunning = false;

export const runMonitoringCycle = async () => {
  if (isRunning) {
    logger.debug('Previous monitoring cycle still active. Skipping turn.');
    return;
  }

  isRunning = true;

  try {
    const now = new Date();

    // Fetch all active monitored APIs
    const activeApis = await prisma.monitoredAPI.findMany({
      where: { is_active: true },
      include: {
        alert_configs: true,
      },
    });

    if (!activeApis || activeApis.length === 0) {
      isRunning = false;
      return;
    }

    // Determine which APIs are due for a health check
    const dueApis = activeApis.filter((api) => {
      if (!api.last_checked_at) return true;
      const elapsedSeconds = (now.getTime() - new Date(api.last_checked_at).getTime()) / 1000;
      return elapsedSeconds >= api.check_interval;
    });

    if (dueApis.length === 0) {
      isRunning = false;
      return;
    }

    logger.info({ count: dueApis.length }, '?? Starting health checks for due APIs...');

    // Run health checks concurrently with fault isolation
    const results = await Promise.allSettled(
      dueApis.map(async (api) => {
        try {
          const res = await HealthCheckService.executeCheck(api);
          logger.debug({
            apiId: api.id,
            name: api.name,
            status: res.healthStatus,
            latency: res.check.response_time_ms,
          }, 'API check completed');
          return res;
        } catch (apiError) {
          logger.error({ err: apiError.message, apiId: api.id, name: api.name }, 'Health check failed unexpectedly.');
          throw apiError;
        }
      })
    );

    const fulfilledCount = results.filter(r => r.status === 'fulfilled').length;
    const rejectedCount = results.filter(r => r.status === 'rejected').length;

    logger.info({
      total: dueApis.length,
      fulfilled: fulfilledCount,
      rejected: rejectedCount,
    }, '? Monitoring cycle finished.');
  } catch (error) {
    logger.error({ err: error.message, stack: error.stack }, 'Fatal error during monitoring cycle.');
  } finally {
    isRunning = false;
  }
};

/**
 * Automatically purges historical health check records older than the retention window.
 * Default retention is 30 days to keep the database lightweight and fast.
 */
export const pruneOldHealthChecks = async (retentionDays = 30) => {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    const deleted = await prisma.monitoringCheck.deleteMany({
      where: {
        checked_at: {
          lt: cutoffDate,
        },
      },
    });

    if (deleted.count > 0) {
      logger.info(
        { count: deleted.count, cutoffDate: cutoffDate.toISOString(), retentionDays },
        'Auto-cleanup: Pruned expired health check logs'
      );
    } else {
      logger.debug({ retentionDays }, 'Auto-cleanup: No expired health check logs found');
    }
  } catch (error) {
    logger.error({ err: error.message }, 'Failed to prune expired health check logs');
  }
};

export const startMonitoringWorker = async () => {
  logger.info(`Monitoring Worker initialized. Cron schedule: ${env.WORKER_INTERVAL_CRON}`);

  // Run an initial check on startup
  runMonitoringCycle().catch((err) => logger.error({ err: err.message }, 'Initial cycle error'));

  // Run initial log cleanup on startup
  pruneOldHealthChecks(30).catch((err) => logger.error({ err: err.message }, 'Initial cleanup error'));

  // Schedule monitoring cycle (node-cron supports 6-field seconds-level cron expressions)
  cron.schedule(env.WORKER_INTERVAL_CRON, () => {
    runMonitoringCycle().catch((err) => logger.error({ err: err.message }, 'Scheduled cycle error'));
  });

  // Schedule daily database maintenance/pruning at midnight (00:00)
  cron.schedule('0 0 * * *', () => {
    logger.info('Running scheduled daily database log pruning...');
    pruneOldHealthChecks(30).catch((err) => logger.error({ err: err.message }, 'Daily cleanup error'));
  });
};

// Start immediately if executed directly
if (process.argv[1] && process.argv[1].endsWith('monitoringWorker.js')) {
  startMonitoringWorker();
}
