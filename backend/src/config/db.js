import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.js';

let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({
      log: ['error', 'warn'],
    });
  }
  prisma = global.__prisma;
}

export const connectDB = async () => {
  try {
    await prisma.$connect();
    logger.info('Database connection established successfully.');
  } catch (error) {
    logger.error({ err: error.message }, 'Failed to connect to the database.');
  }
};

export const disconnectDB = async () => {
  try {
    await prisma.$disconnect();
    logger.info('Database disconnected.');
  } catch (error) {
    logger.error({ err: error.message }, 'Error while disconnecting database.');
  }
};

export default prisma;
