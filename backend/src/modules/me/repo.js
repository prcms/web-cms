import { getPool } from '../../db/pool.js';

export async function findProfileRow(userId, db = getPool()) {
  const [rows] = await db.query(
    `SELECT user_id, university_email, full_name, phone, photo_file_id,
            language, notify_in_app, notify_email, digest_mode, digest_time, last_sign_in_at
       FROM user_account
      WHERE user_id = ?
      LIMIT 1`,
    [userId]
  );
  return rows[0] ?? null;
}

export async function updateProfileSettings(userId, updates, db = getPool()) {
  const fields = [];
  const values = [];

  if ('phone' in updates) {
    fields.push('phone = ?');
    values.push(updates.phone);
  }
  if ('language' in updates) {
    fields.push('language = ?');
    values.push(updates.language);
  }
  if ('notifyInApp' in updates) {
    fields.push('notify_in_app = ?');
    values.push(updates.notifyInApp ? 1 : 0);
  }
  if ('notifyEmail' in updates) {
    fields.push('notify_email = ?');
    values.push(updates.notifyEmail ? 1 : 0);
  }
  if ('digestMode' in updates) {
    fields.push('digest_mode = ?');
    values.push(updates.digestMode);
  }
  if ('digestTime' in updates) {
    fields.push('digest_time = ?');
    values.push(updates.digestTime);
  }

  if (fields.length > 0) {
    values.push(userId);
    await db.query(`UPDATE user_account SET ${fields.join(', ')} WHERE user_id = ?`, values);
  }

  return findProfileRow(userId, db);
}
