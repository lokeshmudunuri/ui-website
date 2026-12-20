import type { Permission, Role } from './lib/permissions.js';

export interface AdminContext {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  permissions: string[];
  granted: Permission[];
  sessionId: string;
  phone: string;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AdminContext;
      rawBody?: Buffer;
    }
  }
}

export {};
