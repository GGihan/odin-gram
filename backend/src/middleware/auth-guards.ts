import type { NextFunction, Request, Response } from 'express';
import { UnauthenticatedError } from '../errors/app.error';

export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.isAuthenticated() || !req.user) {
    throw new UnauthenticatedError(
      'Authentication required to perform this action',
    );
  }

  next();
};
