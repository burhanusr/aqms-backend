// src/shared/middlewares/not-found.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error';

export const notFound = (req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
};
