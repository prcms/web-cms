import { getPool } from './pool.js';

const RETRYABLE_CODES = new Set(['ER_LOCK_DEADLOCK', 'ER_LOCK_WAIT_TIMEOUT']);

/**
 * Runs an async callback inside a MySQL transaction with automatic retry on deadlock.
 */
export async function withTransaction(fn, { pool = getPool(), maxRetries = 3 } = {}) {
  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const result = await fn(conn);
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback().catch(() => {});
      if (RETRYABLE_CODES.has(err?.code) && attempt < maxRetries) {
        continue;
      }
      throw err;
    } finally {
      conn.release();
    }
  }
  throw new Error('Transaction exceeded maximum retries');
}
