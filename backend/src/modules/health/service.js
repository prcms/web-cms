import { checkDatabaseHealth } from '../../db/pool.js';

export async function getHealthStatus() {
  const database = await checkDatabaseHealth();
  return {
    status: 'ok',
    database,
    time: new Date().toISOString(),
  };
}
