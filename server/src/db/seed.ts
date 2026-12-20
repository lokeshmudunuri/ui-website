import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { pool, closePool } from './pool.js';
import { env, rootDir } from '../config/env.js';
import { runMigrations } from './migrate.js';

export async function seedDemoData(): Promise<void> {
  const sql = await fs.readFile(path.join(rootDir, 'supabase', 'seed.sql'), 'utf8');
  await pool.query(sql);
}

export async function ensureAdminFromEnv(): Promise<{ created: boolean; email: string } | null> {
  const email = env.ADMIN_EMAIL.trim().toLowerCase();
  const password = env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn('[seed] ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin bootstrap');
    return null;
  }
  if (password.length < 10) {
    throw new Error('ADMIN_PASSWORD must be at least 10 characters long.');
  }
  const existing = await pool.query('select id from public.admin_users where email = $1', [email]);
  if (existing.rowCount && existing.rowCount > 0) return { created: false, email };
  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `insert into public.admin_users (email, password_hash, full_name, role)
     values ($1, $2, $3, 'owner')`,
    [email, hash, env.ADMIN_NAME || 'Dhaba Owner'],
  );
  return { created: true, email };
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]).endsWith(path.join('db', 'seed.ts'));
if (isEntrypoint) {
  (async () => {
    await runMigrations();
    await seedDemoData();
    const admin = await ensureAdminFromEnv();
    console.log('[seed] demo data applied');
    if (admin) console.log(`[seed] admin ${admin.created ? 'created' : 'already exists'}: ${admin.email}`);
  })()
    .catch((error) => {
      console.error('[seed] failed', error);
      process.exitCode = 1;
    })
    .finally(() => void closePool());
}
