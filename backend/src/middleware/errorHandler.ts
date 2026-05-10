import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { logger } from '../config/logger';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    logger.error(err.message, err.details);
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      details: err.details ?? null
    });
  }

  logger.error('Unexpected error', err);
  return res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
}
