import { beforeAll, describe, expect, it } from 'vitest';
import { getPool } from '../../src/db/pool.js';
import { isDatabaseAvailable, resetTestDatabase } from '../helpers/dbTestHelper.js';
import { runSeed } from '../../src/seed/run.js';

// Live MySQL workflow integration tests (PENDING Docker MySQL 8 setup).
// Skipped automatically when MySQL is unreachable — never faked with mock data.
const dbReady = await isDatabaseAvailable();

describe.skipIf(!dbReady)('Phase 04 live MySQL workflow & audit integration', () => {
  beforeAll(async () => {
    await resetTestDatabase();
    await runSeed();
  });

  it('T-AUD-01: verifies audit_log append-only trigger blocks UPDATE and DELETE', async () => {
    const pool = getPool();
    await pool.query(
      "INSERT INTO audit_log (audit_ref, action, entity_type) VALUES ('AUD-2026-999999', 'TEST', 'TEST')"
    );
    await expect(
      pool.query("UPDATE audit_log SET action = 'HACKED' WHERE audit_ref = 'AUD-2026-999999'")
    ).rejects.toThrow(/append-only/i);
    await expect(
      pool.query("DELETE FROM audit_log WHERE audit_ref = 'AUD-2026-999999'")
    ).rejects.toThrow(/append-only/i);
  });
});
