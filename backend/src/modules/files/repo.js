import { getPool } from '../../db/pool.js';

export async function findFileWithRequest(fileId, db = getPool()) {
  const [rows] = await db.query(
    `SELECT uf.*, cr.student_id, cr.college_id
       FROM uploaded_file uf
       LEFT JOIN clearance_request cr ON cr.request_id = uf.request_id
      WHERE uf.file_id = ?
      LIMIT 1`,
    [fileId]
  );
  return rows[0] ?? null;
}

export async function officeHasActiveTaskOnRequest(officeIds, requestId, db = getPool()) {
  if (!officeIds.length || !requestId) return false;
  const [rows] = await db.query(
    `SELECT 1 FROM clearance_task
      WHERE request_id = ? AND office_id IN (?) AND task_status <> 'WAITING'
      LIMIT 1`,
    [requestId, officeIds]
  );
  return rows.length > 0;
}

export async function logReceiptView({ viewerId, requestId, studentId, item, fileId }, db = getPool()) {
  await db.query(
    `INSERT INTO record_view_log (viewer_id, request_id, student_id, item, file_id)
     VALUES (?, ?, ?, ?, ?)`,
    [viewerId, requestId, studentId, item, fileId]
  );
}
