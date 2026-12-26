import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { ValidationError } from '../utils/AppError.js';

interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

export const validate =
  (schemas: ValidationSchemas): RequestHandler =>
  (req, _res, next) => {
    const errors: Array<{ location: string; path: string; message: string }> = [];

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({ location: 'params', path: issue.path.join('.'), message: issue.message });
        }
      } else {
        req.validatedParams = result.data as Record<string, unknown>;
      }
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({ location: 'query', path: issue.path.join('.'), message: issue.message });
        }
      } else {
        req.validatedQuery = result.data as Record<string, unknown>;
      }
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body ?? {});
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({ location: 'body', path: issue.path.join('.'), message: issue.message });
        }
      } else {
        req.body = result.data;
      }
    }

    if (errors.length > 0) {
      return next(new ValidationError(errors, 'Please review the submitted fields.'));
    }
    return next();
  };
