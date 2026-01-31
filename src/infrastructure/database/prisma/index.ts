import { dbLogger } from '../../logger/winston';
import { prisma } from './client';

export const connectDatabase = async () => {
  try {
    await prisma.$connect();
    dbLogger.info('Database connected successfully');
  } catch (error) {
    dbLogger.error('Database connection failed', error);
    throw error;
  }
};

export const disconnectDatabase = async () => {
  await prisma.$disconnect();
  dbLogger.info('Database disconnected');
};
