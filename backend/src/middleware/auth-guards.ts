import type { RequestHandler } from 'express';
import { UnauthenticatedError } from '../errors/app.error';

export const requireAuth: RequestHandler = (req, res, next) => {
  if (!req.isAuthenticated() || !req.user) {
    throw new UnauthenticatedError(
      'Authentication required to perform this action',
    );
  }

  next();
};
