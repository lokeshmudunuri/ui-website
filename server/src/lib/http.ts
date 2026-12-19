import type { NextFunction, Request, RequestHandler, Response } from 'express';

/** Wraps async route handlers so rejected promises reach the error middleware. */
export const asyncHandler =
  <Req extends Request = Request>(handler: (req: Req, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(handler(req as Req, res, next)).catch(next);
  };

/** Parse a positive integer route param. Throws a 400 AppError-like response if invalid. */
export function parseIdParam(value: unknown, name = 'id'): string {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
    const error = new Error(`Invalid ${name}.`) as Error & { status?: number; code?: string };
    error.status = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }
  return value;
}
