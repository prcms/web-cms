import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '..', '..');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  APP_BASE_URL: z.string().url().default('http://localhost:5173'),
  PUBLIC_VERIFY_BASE_URL: z.string().url().default('http://localhost:5173'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  DB_HOST: z.string().min(1).default('127.0.0.1'),
  DB_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
  DB_USER: z.string().min(1).default('root'),
  DB_PASSWORD: z.string().default(''),
  DB_NAME: z.string().min(1).default('aau_clearance'),
  DB_NAME_TEST: z.string().min(1).default('aau_clearance_test'),

  SESSION_JWT_SECRET: z
    .string()
    .min(32, 'SESSION_JWT_SECRET must be at least 32 characters')
    .default('dev-only-secret-change-me-at-least-32-characters-long'),
  SESSION_COOKIE_NAME: z.string().min(1).default('aau_session'),
  GOOGLE_CLIENT_ID: z.string().default(''),
  ALLOWED_EMAIL_DOMAIN: z.string().min(1).default('aau.edu.et'),

  DEV_LOGIN_ENABLED: z.string().optional().default('false'),

  EMAIL_MODE: z.enum(['console', 'smtp']).default('console'),
  EMAIL_FROM: z.string().default('clearance@aau.edu.et'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().optional().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASSWORD: z.string().optional().default(''),

  STORAGE_DRIVER: z.enum(['local', 'database']).default('local'),
  STORAGE_DIR: z.string().default('./storage'),
  SCHEDULER_ENABLED: z.string().optional().default('true'),
  SCHEDULER_INTERVAL_SECONDS: z.coerce.number().int().min(5).default(60),

  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().optional().default('gemini-3.5-flash-lite'),
  GEMINI_FILE_SEARCH_STORE: z.string().optional().default(''),
});

let cachedEnv = null;

/**
 * Validates process.env and computes devLoginEnabled per 05_PROJECT_STRUCTURE.md section 4.3.
 * Throws if NODE_ENV === 'production' and DEV_LOGIN_ENABLED === 'true'.
 */
export function loadEnv(overrides = null) {
  if (!overrides) {
    dotenv.config({ path: path.join(backendRoot, '.env') });
  }
  const source = overrides ? { ...process.env, ...overrides } : process.env;
  const parsed = envSchema.parse(source);

  // 05_PROJECT_STRUCTURE.md section 4.3: fail fast if unsafe in production
  if (parsed.NODE_ENV === 'production' && parsed.DEV_LOGIN_ENABLED === 'true') {
    throw new Error('DEV_LOGIN_ENABLED must be false in production');
  }

  const devLoginEnabled =
    parsed.DEV_LOGIN_ENABLED === 'true' && parsed.NODE_ENV !== 'production';

  const result = Object.freeze({
    ...parsed,
    devLoginEnabled,
    schedulerEnabled: parsed.SCHEDULER_ENABLED === 'true',
  });

  if (!overrides) {
    cachedEnv = result;
  }
  return result;
}

export function getEnv() {
  if (!cachedEnv) {
    return loadEnv();
  }
  return cachedEnv;
}
