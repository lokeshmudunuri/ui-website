import fs from 'node:fs/promises';
import path from 'node:path';
import { pool, closePool } from './pool.js';
import { rootDir } from '../config/env.js';

const migrationsDir = path.join(rootDir, 'supabase', 'migrations');

export async function runMigrations(): Promise<string[]> {
  const client = await pool.connect();
  const applied: string[] = [];
  try {
    // Supabase provides `anon` / `authenticated` roles; create NOLOGIN
    // placeholders on plain PostgreSQL so RLS policies can be applied.
    await client.query(`
      do $$
      begin
        if not exists (select 1 from pg_roles where rolname = 'anon') then
          begin create role anon nologin; exception when insufficient_privilege then null; end;
        end if;
        if not exists (select 1 from pg_roles where rolname = 'authenticated') then
          begin create role authenticated nologin; exception when insufficient_privilege then null; end;
        end if;
      end $$;
    `);
    await client.query(`
      create table if not exists public.schema_migrations (
        name text primary key,
        applied_at timestamptz not null default now()
      )
    `);
    const existing = await client.query<{ name: string }>('select name from public.schema_migrations');
    const done = new Set(existing.rows.map((row) => row.name));

    const files = (await fs.readdir(migrationsDir)).filter((file) => file.endsWith('.sql')).sort();
    for (const file of files) {
      if (done.has(file)) continue;
      const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8');
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('insert into public.schema_migrations (name) values ($1)', [file]);
        await client.query('COMMIT');
        applied.push(file);
        console.log(`[migrate] applied ${file}`);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
    }
  } finally {
    client.release();
  }
  return applied;
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]).endsWith(path.join('db', 'migrate.ts'));
if (isEntrypoint) {
  runMigrations()
    .then((applied) => {
      console.log(applied.length ? `[migrate] done (${applied.length} applied)` : '[migrate] up to date');
    })
    .catch((error) => {
      console.error('[migrate] failed', error);
      process.exitCode = 1;
    })
    .finally(() => void closePool());
}
