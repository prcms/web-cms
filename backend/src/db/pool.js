import mysql from 'mysql2/promise';
import { getEnv } from '../config/env.js';

let pool = null;

export function getPool(options = null) {
  if (pool && !options) return pool;
  const env = getEnv();
  const dbName =
    options?.database ?? (env.NODE_ENV === 'test' ? env.DB_NAME_TEST : env.DB_NAME);

  const created = mysql.createPool({
    host: options?.host ?? env.DB_HOST,
    port: options?.port ?? env.DB_PORT,
    user: options?.user ?? env.DB_USER,
    password: options?.password ?? env.DB_PASSWORD,
    database: dbName,
    allowPublicKeyRetrieval: true,
    waitForConnections: true,
    connectionLimit: 10,
    timezone: '+00:00',
    dateStrings: false,
    charset: 'utf8mb4',
  });

  if (!options) {
    pool = created;
  }
  return created;
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

export async function checkDatabaseHealth(dbPool = getPool()) {
  try {
    await dbPool.query('SELECT 1 AS ok');
    return 'up';
  } catch {
    return 'down';
  }
}
