import { Request, Response, NextFunction } from 'express';
import { AppError } from '@/shared/errors/AppError';
import { GLOBAL_ERRORS } from '@/shared/errors/errorCodes';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
    return;
  }

  const isProd = process.env['NODE_ENV'] === 'production';

  res.status(500).json({
    error: {
      code: GLOBAL_ERRORS.INTERNAL_SERVER_ERROR,
      message: isProd ? 'An unexpected error occurred.' : err.message,
    },
  });
}
