import { NextFunction, Request, Response } from 'express';
import { apiLogger } from '../../infrastructure/logger/winston';

export const requestLogging = (req: Request, _res: Response, next: NextFunction) => {
  apiLogger.info('Incoming request', {
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  next();
};
