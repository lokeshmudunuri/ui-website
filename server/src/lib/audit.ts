import type { Queryable } from '../db/pool.js';
import { pool } from '../db/pool.js';
import { RESTAURANT_ID } from './constants.js';
import type { Role } from './permissions.js';

export interface AuditActor {
  id: string | null;
  email: string;
  role: string;
}

export async function writeAudit(
  actor: AuditActor | null,
  action: string,
  entityType = '',
  entityId = '',
  metadata: Record<string, unknown> = {},
  options: { ip?: string; db?: Queryable } = {},
): Promise<void> {
  const db = options.db ?? pool;
  try {
    await db.query(
      `insert into public.audit_logs
         (restaurant_id, actor_id, actor_email, actor_role, action, entity_type, entity_id, metadata, ip)
       values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)`,
      [
        RESTAURANT_ID,
        actor?.id ?? null,
        actor?.email ?? 'system',
        actor?.role ?? 'system',
        action,
        entityType,
        entityId,
        JSON.stringify(metadata),
        options.ip ?? null,
      ],
    );
  } catch (error) {
    console.error('[audit] failed to write audit log', error);
  }
}

export function actorFromAdmin(admin: { id: string; email: string; role: Role } | undefined | null): AuditActor | null {
  if (!admin) return null;
  return { id: admin.id, email: admin.email, role: admin.role };
}
