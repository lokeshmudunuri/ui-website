import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const here = path.dirname(fileURLToPath(import.meta.url));

/** Repository root: works from both `server/src/config` (dev) and `server/dist/config` (build). */
export const rootDir = path.resolve(here, '../../..');

// First value wins: workspace `.env` (if any) then repository root `.env`.
// Real process environment variables are never overridden.
dotenv.config({
  path: [path.resolve(process.cwd(), '.env'), path.join(rootDir, '.env')],
  quiet: true,
});

const csv = (value: string): string[] =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().max(65535).default(4000),

  PUBLIC_SITE_URL: z.string().url().default('http://localhost:5173'),
  CORS_ORIGINS: z.string().default('http://localhost:5173,http://localhost:4000'),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  DATABASE_SSL: z
    .string()
    .optional()
    .transform((value) => value === 'true' || value === '1'),

  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  ADMIN_COOKIE_NAME: z.string().min(1).default('cd_admin'),
  ADMIN_SESSION_HOURS: z.coerce.number().int().min(1).max(24 * 30).default(8),

  // Bootstrap only (used by db:seed / create-admin, never by the running API)
  ADMIN_EMAIL: z.string().optional().default(''),
  ADMIN_PASSWORD: z.string().optional().default(''),
  ADMIN_NAME: z.string().optional().default('Dhaba Manager'),

  // Optional integrations (server-side only)
  GOOGLE_MAPS_API_KEY: z.string().optional().default(''),
  GOOGLE_PLACE_ID: z.string().optional().default(''),
  GOOGLE_REVIEW_URL: z.string().optional().default(''),
  GOOGLE_MAPS_URL: z.string().optional().default(''),
  INSTAGRAM_ACCESS_TOKEN: z.string().optional().default(''),
  INSTAGRAM_BUSINESS_ACCOUNT_ID: z.string().optional().default(''),
  INSTAGRAM_PROFILE_URL: z.string().optional().default(''),

  // Unified platform settings
  UPLOAD_DIR: z.string().optional().default(''),
  INTEGRATION_ENCRYPTION_KEY: z.string().optional().default(''),
  PAYMENT_PROVIDER: z.string().optional().default(''),
  PAYMENT_WEBHOOK_SECRET: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`);
  console.error(`\n[config] Invalid environment configuration:\n${issues.join('\n')}\n`);
  throw new Error('Invalid environment configuration. Check your .env file (see .env.example).');
}

const raw = parsed.data;

export const env = {
  ...raw,
  corsOrigins: csv(raw.CORS_ORIGINS),
  isProduction: raw.NODE_ENV === 'production',
  isTest: raw.NODE_ENV === 'test',
} as const;

export type Env = typeof env;
