import type { RequestHandler } from 'express';
import type { UserRole } from '../config/constants.js';
import { ForbiddenError, UnauthorizedError } from '../utils/AppError.js';

export const authorize =
  (...allowedRoles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Please sign in to continue.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError('You do not have access to this resource.'));
    }
    return next();
  };
