import type { NextFunction, Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { pool } from '../db/pool.js';
import { AppError, forbidden, unauthorized } from '../lib/errors.js';
import { permissionsFor, type Permission, type Role } from '../lib/permissions.js';
import { sha256 } from '../lib/crypto.js';
import '../types.js';

interface JwtPayload {
  sub: string;
  role: Role;
  sid: string;
}

interface AdminRow {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  permissions: string[];
  is_active: boolean;
  phone: string;
  session_id: string;
}

export function readAuthToken(req: Request): string | null {
  const token = req.cookies?.[env.ADMIN_COOKIE_NAME];
  return typeof token === 'string' && token.length > 0 ? token : null;
}

export async function resolveAdminFromToken(token: string): Promise<AdminRow | null> {
  let payload: JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
  if (!payload?.sub || !payload?.sid) return null;
  const tokenHash = sha256(token);
  const result = await pool.query<AdminRow>(
    `select u.id, u.email, u.full_name, u.role, u.permissions, u.is_active, u.phone, s.id as session_id
     from public.admin_sessions s
     join public.admin_users u on u.id = s.admin_user_id
     where s.id = $1 and s.token_hash = $2 and s.revoked_at is null and s.expires_at > now()
       and u.is_active = true
     limit 1`,
    [payload.sid, tokenHash],
  );
  return result.rows[0] ?? null;
}

export function attachAdminFromRow(req: Request, row: AdminRow): void {
  req.admin = {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    permissions: row.permissions ?? [],
    granted: permissionsFor(row.role, row.permissions ?? []),
    sessionId: row.session_id,
    phone: row.phone,
  };
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = readAuthToken(req);
  if (!token) {
    next(unauthorized());
    return;
  }
  resolveAdminFromToken(token)
    .then((row) => {
      if (!row) {
        next(unauthorized('Your session has expired. Please sign in again.'));
        return;
      }
      attachAdminFromRow(req, row);
      next();
    })
    .catch(next);
};

export function requirePermission(...required: Permission[]): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.admin) {
      next(unauthorized());
      return;
    }
    const missing = required.filter((permission) => !req.admin!.granted.includes(permission));
    if (missing.length > 0) {
      next(forbidden('You do not have permission to perform this action.'));
      return;
    }
    next();
  };
}

export function requireOwner(): RequestHandler {
  return (req, _res, next) => {
    if (!req.admin) {
      next(unauthorized());
      return;
    }
    if (req.admin.role !== 'owner') {
      next(forbidden('This action is restricted to the restaurant owner.'));
      return;
    }
    next();
  };
}

export function assertPermission(req: Request, permission: Permission): void {
  if (!req.admin?.granted.includes(permission)) {
    throw new AppError(403, 'FORBIDDEN', 'You do not have permission to perform this action.');
  }
}

export function requireAnyPermission(...required: Permission[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.admin) {
      next(unauthorized());
      return;
    }
    const ok = required.some((permission) => req.admin!.granted.includes(permission));
    if (!ok) {
      next(forbidden('You do not have permission to perform this action.'));
      return;
    }
    next();
  };
}
