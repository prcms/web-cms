import { beforeAll, describe, expect, it } from 'vitest';
import { getPool } from '../../src/db/pool.js';
import { isDatabaseAvailable, resetTestDatabase } from '../helpers/dbTestHelper.js';

// Live MySQL integration tests (PENDING Docker MySQL 8 setup).
// Skipped automatically when MySQL is unreachable — never faked with mock data.
const dbReady = await isDatabaseAvailable();

describe.skipIf(!dbReady)('Phase 01–02 live MySQL integration (aau_clearance_test)', () => {
  beforeAll(async () => {
    await resetTestDatabase();
  });

  it('T-RBAC-04: confirms no ROLE_GATE_GUARD exists in role table (BR-005)', async () => {
    const [rows] = await getPool().query(
      "SELECT role_code FROM role WHERE role_code LIKE '%GATE%'"
    );
    expect(rows).toHaveLength(0);
  });
});
