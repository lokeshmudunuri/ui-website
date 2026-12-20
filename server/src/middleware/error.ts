import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../lib/errors.js';
import { env } from '../config/env.js';

export const apiNotFound: RequestHandler = (req, _res, next) => {
  next(new AppError(404, 'NOT_FOUND', `Route not found: ${req.method} ${req.path}`));
};

interface PgError {
  code?: string;
  constraint?: string;
  detail?: string;
}

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Some fields are invalid.',
        details: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    });
    return;
  }

  if (error instanceof AppError) {
    res.status(error.status).json({
      error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) },
    });
    return;
  }

  const pgError = error as PgError;
  if (pgError?.code === '23505') {
    res.status(409).json({
      error: { code: 'CONFLICT', message: 'A record with these details already exists.' },
    });
    return;
  }
  if (pgError?.code === '23503') {
    res.status(409).json({
      error: { code: 'CONFLICT', message: 'This record is still referenced by other data.' },
    });
    return;
  }
  if (pgError?.code === '22P02' || pgError?.code === '23514') {
    res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Invalid input value.' },
    });
    return;
  }

  const bodyError = error as { type?: string; status?: number };
  if (bodyError?.type === 'entity.too.large') {
    res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large.' } });
    return;
  }
  if (bodyError?.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' } });
    return;
  }

  console.error(`[error] ${req.method} ${req.originalUrl}`, error);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong on our side. Please try again.',
      ...(env.NODE_ENV !== 'production' && error instanceof Error ? { debug: error.message } : {}),
    },
  });
};
