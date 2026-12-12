import { getPool } from '../db/pool.js';
import { sendEmail } from './emailAdapter.js';
import { toMysqlDatetime } from '../utils/dates.js';

/**
 * Creates IN_APP and EMAIL notification rows.
 * Per BR-066, if email delivery fails the IN_APP row remains intact and the EMAIL row is marked FAILED for retry.
 * Never imports Express.
 */
export async function notifyUser(
  { userId, email = null, requestId = null, taskId = null, type, title, body = null, linkPath = null },
  { db = getPool() } = {}
) {
  const [[prefs]] = await db.query(
    'SELECT university_email, notify_in_app, notify_email FROM user_account WHERE user_id = ? LIMIT 1',
    [userId]
  );
  if (!prefs) return;

  if (prefs.notify_in_app) {
    await db.query(
      `INSERT INTO notification
         (user_id, request_id, task_id, type, title, body, link_path, channel, delivery_status, attempts, sent_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'IN_APP', 'SENT', 1, ?)`,
      [userId, requestId, taskId, type, title, body, linkPath, toMysqlDatetime(new Date())]
    );
  }

  if (prefs.notify_email) {
    const recipient = email || prefs.university_email;
    const [res] = await db.query(
      `INSERT INTO notification
         (user_id, request_id, task_id, type, title, body, link_path, channel, delivery_status, attempts)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'EMAIL', 'PENDING', 0)`,
      [userId, requestId, taskId, type, title, body, linkPath]
    );
    const notificationId = res.insertId;
    try {
      await sendEmail({ to: recipient, subject: title, text: body || title });
      await db.query(
        "UPDATE notification SET delivery_status = 'SENT', attempts = 1, sent_at = ? WHERE notification_id = ?",
        [toMysqlDatetime(new Date()), notificationId]
      );
    } catch {
      await db.query(
        "UPDATE notification SET delivery_status = 'FAILED', attempts = 1 WHERE notification_id = ?",
        [notificationId]
      );
    }
  }
}

export async function notifyOfficeOfficers(
  { officeId, requestId = null, taskId = null, type, title, body = null, linkPath = null },
  { db = getPool() } = {}
) {
  if (!officeId) return;
  const [rows] = await db.query(
    `SELECT DISTINCT user_id
       FROM role_assignment
      WHERE office_id = ? AND status = 'ACTIVE'`,
    [officeId]
  );
  for (const row of rows) {
    await notifyUser(
      { userId: Number(row.user_id), requestId, taskId, type, title, body, linkPath },
      { db }
    );
  }
}

export async function notifyCollegeAdmins(
  { collegeId, requestId = null, type, title, body = null, linkPath = null },
  { db = getPool() } = {}
) {
  if (!collegeId) return;
  const [rows] = await db.query(
    `SELECT DISTINCT ra.user_id
       FROM role_assignment ra
       JOIN role r ON r.role_id = ra.role_id
      WHERE ra.college_id = ? AND r.role_code = 'ROLE_COLLEGE_ADMIN' AND ra.status = 'ACTIVE'`,
    [collegeId]
  );
  for (const row of rows) {
    await notifyUser(
      { userId: Number(row.user_id), requestId, type, title, body, linkPath },
      { db }
    );
  }
}
