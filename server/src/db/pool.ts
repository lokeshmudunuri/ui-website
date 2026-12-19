import pg from 'pg';
import { env } from '../config/env.js';

const { Pool, types } = pg;

// Keep DATE (OID 1082) and TIME (OID 1083) as raw strings so no timezone
// conversion ever shifts a restaurant-local date or slot.
types.setTypeParser(1082, (value: string) => value);
types.setTypeParser(1083, (value: string) => value);
// NUMERIC (OID 1700) → JS number (prices are small, 2-decimal values).
types.setTypeParser(1700, (value: string) => Number(value));
// BIGINT (OID 20) counts → JS number (counts are small).
types.setTypeParser(20, (value: string) => Number(value));

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  ssl: env.DATABASE_SSL ? { rejectUnauthorized: false } : undefined,
  max: 10,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 10_000,
});

pool.on('error', (error) => {
  console.error('[db] Unexpected idle client error', error);
});

export type Queryable = Pick<pg.Pool | pg.PoolClient, 'query'>;

/** Run a callback inside a transaction. Rolls back on any thrown error. */
export async function withTransaction<T>(callback: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // Connection may already be broken; the original error is more useful.
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function closePool(): Promise<void> {
  await pool.end();
}
