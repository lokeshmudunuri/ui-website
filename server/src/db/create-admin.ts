import bcrypt from 'bcryptjs';
import { pool, closePool } from './pool.js';
import { env } from '../config/env.js';

/**
 * Create or update an admin account from environment variables.
 * Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... ADMIN_NAME=... ADMIN_ROLE=owner npm run create-admin
 */
async function main(): Promise<void> {
  const email = env.ADMIN_EMAIL.trim().toLowerCase();
  const password = env.ADMIN_PASSWORD;
  const role = (process.env.ADMIN_ROLE ?? 'owner').trim();
  if (!email || !password) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required.');
  if (password.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters long.');
  if (!['owner', 'manager', 'staff'].includes(role)) throw new Error('ADMIN_ROLE must be owner, manager or staff.');

  const hash = await bcrypt.hash(password, 12);
  const result = await pool.query(
    `insert into public.admin_users (email, password_hash, full_name, role)
     values ($1, $2, $3, $4)
     on conflict (email) do update
       set password_hash = excluded.password_hash,
           full_name = case when excluded.full_name <> '' then excluded.full_name else admin_users.full_name end,
           role = excluded.role,
           is_active = true
     returning id, email, role`,
    [email, hash, env.ADMIN_NAME || 'Dhaba Owner', role],
  );
  console.log(`[create-admin] ready: ${result.rows[0].email} (${result.rows[0].role})`);
}

main()
  .catch((error) => {
    console.error('[create-admin] failed', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => void closePool());
