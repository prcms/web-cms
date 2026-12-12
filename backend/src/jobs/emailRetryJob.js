import { getPool } from '../db/pool.js';
import { configService } from '../services/configService.js';
import { sendEmail } from '../services/emailAdapter.js';
import { toMysqlDatetime } from '../utils/dates.js';

/**
 * Retries FAILED EMAIL notifications up to notify.email_retry_limit (default 3, BR-066).
 * IN_APP notifications are never deleted or altered when email fails.
 */
export async function runEmailRetryJob({ asOf = new Date(), db = getPool() } = {}) {
  const retryLimit = Number((await configService.get('notify.email_retry_limit', { db })) ?? 3);
  const [rows] = await db.query(
    `SELECT n.notification_id, n.title, n.body, n.attempts, u.university_email
       FROM notification n
       JOIN user_account u ON u.user_id = n.user_id
      WHERE n.channel = 'EMAIL'
        AND n.delivery_status = 'FAILED'
        AND n.attempts < ?
      ORDER BY n.created_at ASC
      LIMIT 50`,
    [retryLimit]
  );

  let sent = 0;
  let failed = 0;
  const nowSql = toMysqlDatetime(asOf);

  for (const r of rows) {
    try {
      await sendEmail({
        to: r.university_email,
        subject: r.title,
        text: r.body || r.title,
      });
      await db.query(
        "UPDATE notification SET delivery_status = 'SENT', attempts = attempts + 1, sent_at = ? WHERE notification_id = ?",
        [nowSql, r.notification_id]
      );
      sent += 1;
    } catch {
      await db.query(
        "UPDATE notification SET delivery_status = 'FAILED', attempts = attempts + 1 WHERE notification_id = ?",
        [r.notification_id]
      );
      failed += 1;
    }
  }

  return { attempted: rows.length, sent, failed };
}
