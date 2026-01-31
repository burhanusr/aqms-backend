import winston from 'winston';
import path from 'path';
import { env } from '../../config';

const logDir = env.LOG_DIR;
const logLevel = env.LOG_LEVEL;

// Custom log format
const customFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let metaStr = '';
    if (Object.keys(meta).length > 0) {
      metaStr = JSON.stringify(meta, null, 2);
    }
    return `${timestamp} [${level.toUpperCase()}]: ${message} ${metaStr}`;
  })
);

// Console format with colors
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let metaStr = '';
    if (Object.keys(meta).length > 0) {
      metaStr = JSON.stringify(meta);
    }
    return `${timestamp} [${level}]: ${message} ${metaStr}`;
  })
);

// Base logger configuration
const createLogger = (filename: string) => {
  return winston.createLogger({
    level: logLevel,
    format: customFormat,
    transports: [
      // Console output
      new winston.transports.Console({
        format: consoleFormat,
      }),
      // // File output - all logs
      // new winston.transports.File({
      //   filename: path.join(logDir, `${filename}.log`),
      //   maxsize: 10485760, // 10MB
      //   maxFiles: 5,
      // }),
      // // File output - errors only
      // new winston.transports.File({
      //   filename: path.join(logDir, `${filename}-error.log`),
      //   level: 'error',
      //   maxsize: 10485760,
      //   maxFiles: 5,
      // }),
    ],
  });
};

// Application logger
const logger = createLogger('app');

// API logger
export const apiLogger = createLogger('api');

// MQTT logger
export const mqttLogger = createLogger('mqtt');

// Database logger
export const dbLogger = createLogger('db');

export default logger;
