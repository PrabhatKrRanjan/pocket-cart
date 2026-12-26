import type { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { isProd } from '../config/env.js';
import { logger } from '../config/logger.js';
import { AppError } from '../utils/AppError.js';

interface MongoDuplicateError {
  code?: number;
  keyValue?: Record<string, unknown>;
}

export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, _next) => {
  const reqId = req.id || 'unknown';

  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error({ err, requestId: reqId }, err.message);
    }
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
      message: err.message,
      requestId: reqId,
    });
    return;
  }

  const mongoErr = err as MongoDuplicateError;
  if (mongoErr && typeof mongoErr === 'object' && mongoErr.code === 11000) {
    const field = Object.keys(mongoErr.keyValue ?? {})[0] ?? 'field';
    const message = `A record with this ${field} already exists.`;
    res.status(409).json({
      success: false,
      error: { code: 'CONFLICT', message },
      message,
      requestId: reqId,
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    const message = `Invalid identifier for ${err.path}.`;
    res.status(400).json({
      success: false,
      error: { code: 'BAD_REQUEST', message },
      message,
      requestId: reqId,
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const message = 'Database validation failed.';
    res.status(422).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message, details: err.message },
      message,
      requestId: reqId,
    });
    return;
  }

  logger.error({ err, requestId: reqId }, 'Unhandled server error');
  const message = isProd
    ? 'Something went wrong. Please try again later.'
    : err instanceof Error
      ? err.message
      : 'Internal server error';

  res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message },
    message,
    requestId: reqId,
  });
};
