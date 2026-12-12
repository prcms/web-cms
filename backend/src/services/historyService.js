import { getPool } from '../db/pool.js';

/**
 * Writes append-only request_history and task_escalation entries (BR-067).
 * Never imports Express.
 */
export async function writeRequestHistory(
  { requestId, eventType, actorUserId = null, officeId = null, taskId = null, detail = null },
  { db = getPool() } = {}
) {
  await db.query(
    `INSERT INTO request_history (request_id, event_type, actor_user_id, office_id, task_id, detail)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      requestId,
      eventType,
      actorUserId,
      officeId,
      taskId,
      detail ? JSON.stringify(detail) : null,
    ]
  );
}

export async function writeTaskEscalation(
  { taskId, kind, sentBy = null, notifiedUserId = null, note = null },
  { db = getPool() } = {}
) {
  await db.query(
    `INSERT INTO task_escalation (task_id, kind, sent_by, notified_user_id, note)
     VALUES (?, ?, ?, ?, ?)`,
    [taskId, kind, sentBy, notifiedUserId, note]
  );
}
