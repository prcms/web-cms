import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { loadEnv } from '../../src/config/env.js';
import { runSqlFile } from '../../src/db/runSqlFile.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, '..', '..', '..', 'docs', '03_DATABASE_SCHEMA.sql');

export async function isDatabaseAvailable() {
  const env = loadEnv();
  let conn;
  try {
    conn = await mysql.createConnection({
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      allowPublicKeyRetrieval: true,
      connectTimeout: 1500,
    });
    await conn.query('SELECT 1');
    return true;
  } catch {
    return false;
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}

export async function resetTestDatabase() {
  const env = loadEnv();
  await runSqlFile({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    dbName: env.DB_NAME_TEST,
    sqlFilePath: schemaPath,
  });
}
