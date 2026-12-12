import { getPool } from '../db/pool.js';

/**
 * Generates an append-only audit_log row with reference AUD-YYYY-NNNNNN (FR-108, FR-120, BR-067).
 * Never imports Express.
 */
export async function writeAudit(
  {
    actorId = null,
    actorRoleCode = null,
    actorTitle = null,
    collegeId = null,
    action,
    entityType,
    entityId = null,
    requestId = null,
    detail = null,
  },
  { db = getPool() } = {}
) {
  const year = new Date().getUTCFullYear();
  const [[row]] = await db.query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(audit_ref, 10) AS UNSIGNED)), 0) AS last_seq
       FROM audit_log
      WHERE audit_ref LIKE ?`,
    [`AUD-${year}-%`]
  );
  const nextSeq = Number(row?.last_seq ?? 0) + 1;
  const auditRef = `AUD-${year}-${String(nextSeq).padStart(6, '0')}`;

  await db.query(
    `INSERT INTO audit_log
       (audit_ref, actor_id, actor_role_code, actor_title, college_id, action, entity_type, entity_id, request_id, detail)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      auditRef,
      actorId,
      actorRoleCode,
      actorTitle,
      collegeId,
      action,
      entityType,
      entityId,
      requestId,
      detail ? JSON.stringify(detail) : null,
    ]
  );

  return auditRef;
}
