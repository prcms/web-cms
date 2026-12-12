import { getPool } from '../db/pool.js';
import { toMysqlDatetime } from '../utils/dates.js';

export async function runAnnouncementPublishJob({ asOf = new Date(), db = getPool() } = {}) {
  const cutoff = toMysqlDatetime(asOf);
  const [res] = await db.query(
    `UPDATE announcement
        SET status = 'PUBLISHED'
      WHERE status = 'SCHEDULED'
        AND publish_at IS NOT NULL
        AND publish_at <= ?`,
    [cutoff]
  );
  return { published: Number(res.affectedRows ?? 0) };
}
