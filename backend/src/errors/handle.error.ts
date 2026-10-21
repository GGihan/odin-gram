import type { Request, Response, NextFunction } from 'express';
import { normalizeError } from './normalize.error';
import { env } from '../config/env';

export function handleError(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const normalized = normalizeError(err);

  // Log 500s and unhandled errors for developer inspection
  if (normalized.statusCode >= 500) {
    console.error('Internal Server Error:', {
      message: normalized.message,
      stack: normalized.stack,
      path: req.originalUrl,
      method: req.method,
    });
  }

  // Hide 500 error messages from end users in production
  const clientMessage =
    env.isProduction && normalized.statusCode >= 500
      ? 'Internal server error'
      : normalized.message;

  // access error.message instead of just message
  res.status(normalized.statusCode).json({
    success: false,
    message: clientMessage,
    statusCode: normalized.statusCode,
    ...(env.isProduction ? {} : { stack: normalized.stack }),
  });
}
