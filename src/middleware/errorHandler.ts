import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { failure } from '../utils/response';

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err instanceof AppError ? err.message : 'Internal Server Error';

  console.error(`[ERROR] ${req.method} ${req.originalUrl} →`, err.message);
  if (statusCode === 500) console.error(err.stack);

  res.status(statusCode).json(failure(message));
};

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json(failure(`Route ${req.originalUrl} not found`));
};