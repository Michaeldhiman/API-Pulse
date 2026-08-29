import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { startMonitoringWorker } from './workers/monitoringWorker.js';

const startServer = async () => {
  try {
    await connectDB();

    // Start background cron monitoring worker alongside HTTP server
    startMonitoringWorker().catch((err) => {
      logger.error({ err: err.message }, 'Failed to start background monitoring worker.');
    });

    const server = app.listen(env.PORT, () => {
      logger.info(`🚀 API Monitoring Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    });

    const shutdown = async (signal) => {
      logger.info(`Received ${signal}. Gracefully shutting down...`);
      server.close(async () => {
        await disconnectDB();
        logger.info('HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    logger.error({ err: error.message }, 'Failed to start server.');
    process.exit(1);
  }
};

startServer();
