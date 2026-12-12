import { getPool } from '../../db/pool.js';
import { withTransaction } from '../../db/tx.js';
import { saveUploadedFile } from '../../services/fileStorage.js';
import { deleteFromFileSearch } from '../../services/geminiService.js';
import { writeAudit } from '../../services/auditService.js';
import { indexKnowledgeVersion } from '../../jobs/aiIndexingJob.js';
import { toMysqlDatetime } from '../../utils/dates.js';
import { Errors, ERROR_CODES } from '../../utils/errors.js';

const KNOWLEDGE_ALLOWED_MIME = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
]);

export function validateKnowledgeFile(file, maxMb = 20) {
  if (!file) {
    throw Errors.validation('Document file is required.', [{ field: 'file', message: 'Required.' }]);
  }
  if (!KNOWLEDGE_ALLOWED_MIME.has(file.mimetype)) {
    throw new Errors.validation().constructor
      ? Object.assign(Errors.validation('Unsupported knowledge document file type.'), {
          status: 415,
          code: ERROR_CODES.UNSUPPORTED_FILE_TYPE,
        })
      : Errors.validation('Unsupported file type.');
  }
  if (file.size > maxMb * 1024 * 1024) {
    throw Object.assign(Errors.validation(`Knowledge file exceeds ${maxMb} MB.`), {
      status: 413,
      code: ERROR_CODES.FILE_TOO_LARGE,
    });
  }
}

export async function listKnowledgeDocuments() {
  const [rows] = await getPool().query(
    `SELECT kd.document_id, kd.title, kd.category, kd.department_label, kd.description,
            kd.status, kd.current_version_id, kd.updated_at,
            kdv.version_id, kdv.version_no, kdv.approval_status, kdv.approval_reference,
            kdv.indexing_status, kdv.indexing_error, kdv.indexed_at
       FROM knowledge_document kd
       LEFT JOIN knowledge_document_version kdv
         ON kdv.version_id = COALESCE(
              kd.current_version_id,
              (SELECT MAX(v2.version_id) FROM knowledge_document_version v2 WHERE v2.document_id = kd.document_id)
            )
      ORDER BY kd.updated_at DESC`
  );
  return rows.map((r) => ({
    documentId: Number(r.document_id),
    title: r.title,
    category: r.category,
    departmentLabel: r.department_label ?? null,
    description: r.description ?? null,
    status: r.status,
    latestVersionId: r.version_id ? Number(r.version_id) : null,
    latestVersionNo: r.version_no ? Number(r.version_no) : null,
    approvalStatus: r.approval_status ?? null,
    approvalReference: r.approval_reference ?? null,
    indexingStatus: r.indexing_status ?? null,
    indexingError: r.indexing_error ?? null,
    indexedAt: r.indexed_at ? new Date(r.indexed_at).toISOString() : null,
    updatedAt: new Date(r.updated_at).toISOString(),
  }));
}

export async function getKnowledgeDocument(documentId) {
  const db = getPool();
  const [[doc]] = await db.query(
    'SELECT * FROM knowledge_document WHERE document_id = ? LIMIT 1',
    [documentId]
  );
  if (!doc) throw Errors.notFound();

  const [versions] = await db.query(
    `SELECT * FROM knowledge_document_version
      WHERE document_id = ?
      ORDER BY version_no DESC`,
    [documentId]
  );

  return {
    documentId: Number(doc.document_id),
    title: doc.title,
    category: doc.category,
    departmentLabel: doc.department_label ?? null,
    description: doc.description ?? null,
    status: doc.status,
    currentVersionId: doc.current_version_id ? Number(doc.current_version_id) : null,
    versions: versions.map((v) => ({
      versionId: Number(v.version_id),
      versionNo: Number(v.version_no),
      displayName: v.display_name,
      mimeType: v.mime_type,
      sizeBytes: Number(v.size_bytes),
      changeNote: v.change_note ?? null,
      approvalStatus: v.approval_status,
      approvalReference: v.approval_reference ?? null,
      indexingStatus: v.indexing_status,
      indexingError: v.indexing_error ?? null,
      indexedAt: v.indexed_at ? new Date(v.indexed_at).toISOString() : null,
      archivedAt: v.archived_at ? new Date(v.archived_at).toISOString() : null,
      createdAt: new Date(v.created_at).toISOString(),
    })),
  };
}

export async function createKnowledgeDocument(auth, body, file) {
  validateKnowledgeFile(file);
  const stored = await saveUploadedFile({
    buffer: file.buffer,
    originalName: file.originalname,
    mimeType: file.mimetype,
    subDir: 'knowledge',
  });

  return withTransaction(async (conn) => {
    const [fileRes] = await conn.query(
      `INSERT INTO uploaded_file
         (purpose, uploaded_by, original_name, stored_path, mime_type, size_bytes, checksum_sha256, version_no, is_current)
       VALUES ('KNOWLEDGE_DOCUMENT', ?, ?, ?, ?, ?, ?, 1, 1)`,
      [
        auth.userId,
        stored.originalName,
        stored.storedPath,
        stored.mimeType,
        stored.sizeBytes,
        stored.checksumSha256,
      ]
    );
    const fileId = Number(fileRes.insertId);

    const [docRes] = await conn.query(
      `INSERT INTO knowledge_document (title, category, department_label, description, language, status, created_by)
       VALUES (?, ?, ?, ?, 'en', 'ACTIVE', ?)`,
      [body.title, body.category, body.departmentLabel ?? null, body.description ?? null, auth.userId]
    );
    const documentId = Number(docRes.insertId);

    const [verRes] = await conn.query(
      `INSERT INTO knowledge_document_version
         (document_id, version_no, original_file_id, display_name, mime_type, size_bytes, checksum_sha256,
          change_note, approval_status, indexing_status, created_by)
       VALUES (?, 1, ?, ?, ?, ?, ?, ?, 'PENDING', 'UPLOADED', ?)`,
      [
        documentId,
        fileId,
        `${body.title} (v1)`,
        stored.mimeType,
        stored.sizeBytes,
        stored.checksumSha256,
        body.changeNote ?? 'Initial upload',
        auth.userId,
      ]
    );
    const versionId = Number(verRes.insertId);

    await writeAudit(
      {
        actorId: auth.userId,
        actorRoleCode: auth.primaryRoleCode,
        action: 'KNOWLEDGE_DOCUMENT_UPLOADED',
        entityType: 'KNOWLEDGE_DOCUMENT',
        entityId: documentId,
        detail: { title: body.title, versionId },
      },
      { db: conn }
    );

    return {
      documentId,
      versionId,
      versionNo: 1,
      approvalStatus: 'PENDING',
      indexingStatus: 'UPLOADED',
    };
  });
}

export async function uploadKnowledgeVersion(auth, documentId, { changeNote = null }, file) {
  validateKnowledgeFile(file);
  const stored = await saveUploadedFile({
    buffer: file.buffer,
    originalName: file.originalname,
    mimeType: file.mimetype,
    subDir: 'knowledge',
  });

  return withTransaction(async (conn) => {
    const [[doc]] = await conn.query(
      'SELECT * FROM knowledge_document WHERE document_id = ? LIMIT 1',
      [documentId]
    );
    if (!doc) throw Errors.notFound();

    const [[maxVer]] = await conn.query(
      'SELECT COALESCE(MAX(version_no), 0) AS max_no FROM knowledge_document_version WHERE document_id = ?',
      [documentId]
    );
    const nextNo = Number(maxVer.max_no) + 1;

    const [fileRes] = await conn.query(
      `INSERT INTO uploaded_file
         (purpose, uploaded_by, original_name, stored_path, mime_type, size_bytes, checksum_sha256, version_no, is_current)
       VALUES ('KNOWLEDGE_DOCUMENT', ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        auth.userId,
        stored.originalName,
        stored.storedPath,
        stored.mimeType,
        stored.sizeBytes,
        stored.checksumSha256,
        nextNo,
      ]
    );

    const [verRes] = await conn.query(
      `INSERT INTO knowledge_document_version
         (document_id, version_no, original_file_id, display_name, mime_type, size_bytes, checksum_sha256,
          change_note, approval_status, indexing_status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 'UPLOADED', ?)`,
      [
        documentId,
        nextNo,
        fileRes.insertId,
        `${doc.title} (v${nextNo})`,
        stored.mimeType,
        stored.sizeBytes,
        stored.checksumSha256,
        changeNote ?? `Version ${nextNo}`,
        auth.userId,
      ]
    );

    return {
      documentId: Number(documentId),
      versionId: Number(verRes.insertId),
      versionNo: nextNo,
      approvalStatus: 'PENDING',
      indexingStatus: 'UPLOADED',
    };
  });
}

export async function approveKnowledgeVersion(
  auth,
  documentId,
  versionId,
  { approvalReference },
  { geminiClient = null } = {}
) {
  await withTransaction(async (conn) => {
    const [[ver]] = await conn.query(
      'SELECT * FROM knowledge_document_version WHERE version_id = ? AND document_id = ? FOR UPDATE',
      [versionId, documentId]
    );
    if (!ver) throw Errors.notFound();

    const now = toMysqlDatetime(new Date());
    await conn.query(
      `UPDATE knowledge_document_version
          SET approval_status = 'APPROVED', approval_reference = ?, approved_by = ?, approved_at = ?
        WHERE version_id = ?`,
      [approvalReference, auth.userId, now, versionId]
    );
    await conn.query(
      'UPDATE knowledge_document SET current_version_id = ? WHERE document_id = ?',
      [versionId, documentId]
    );
    await writeAudit(
      {
        actorId: auth.userId,
        actorRoleCode: auth.primaryRoleCode,
        action: 'KNOWLEDGE_VERSION_APPROVED',
        entityType: 'KNOWLEDGE_DOCUMENT_VERSION',
        entityId: versionId,
        detail: { documentId, approvalReference },
      },
      { db: conn }
    );
  });

  // Trigger indexing into Gemini File Search (BR-075: only approved & indexed docs are used)
  const indexResult = await indexKnowledgeVersion(versionId, { geminiClient });
  return {
    documentId: Number(documentId),
    versionId: Number(versionId),
    approvalStatus: 'APPROVED',
    indexingStatus: indexResult?.indexingStatus || 'PROCESSING',
    indexingError: indexResult?.error ?? null,
  };
}

export async function retryKnowledgeIndexing(
  auth,
  documentId,
  versionId,
  { geminiClient = null } = {}
) {
  const [[ver]] = await getPool().query(
    'SELECT * FROM knowledge_document_version WHERE version_id = ? AND document_id = ? LIMIT 1',
    [versionId, documentId]
  );
  if (!ver) throw Errors.notFound();
  if (ver.approval_status !== 'APPROVED') {
    throw Errors.conflict(ERROR_CODES.REQUEST_NOT_EDITABLE, 'Approve the version before indexing.');
  }
  const indexResult = await indexKnowledgeVersion(versionId, { geminiClient });
  return {
    documentId: Number(documentId),
    versionId: Number(versionId),
    indexingStatus: indexResult?.indexingStatus || 'FAILED',
    indexingError: indexResult?.error ?? null,
  };
}

export async function retireKnowledgeVersion(
  auth,
  documentId,
  versionId,
  { geminiClient = null } = {}
) {
  const [[ver]] = await getPool().query(
    'SELECT * FROM knowledge_document_version WHERE version_id = ? AND document_id = ? LIMIT 1',
    [versionId, documentId]
  );
  if (!ver) throw Errors.notFound();

  if (ver.gemini_document_name) {
    try {
      await deleteFromFileSearch(ver.gemini_document_name, { client: geminiClient });
    } catch {
      // Log/continue so retirement still marks ARCHIVED even if external delete fails
    }
  }

  await withTransaction(async (conn) => {
    const now = toMysqlDatetime(new Date());
    await conn.query(
      "UPDATE knowledge_document_version SET indexing_status = 'ARCHIVED', archived_at = ? WHERE version_id = ?",
      [now, versionId]
    );
    await writeAudit(
      {
        actorId: auth.userId,
        actorRoleCode: auth.primaryRoleCode,
        action: 'KNOWLEDGE_VERSION_RETIRED',
        entityType: 'KNOWLEDGE_DOCUMENT_VERSION',
        entityId: versionId,
        detail: { documentId },
      },
      { db: conn }
    );
  });

  return { documentId: Number(documentId), versionId: Number(versionId), indexingStatus: 'ARCHIVED' };
}

/**
 * Aggregate AI usage summary — NEVER returns student message text or PII (FR-135).
 */
export async function getAiUsageSummary() {
  const db = getPool();
  const [[totals]] = await db.query(
    `SELECT
       COUNT(*) AS total_calls,
       SUM(outcome = 'OK') AS answered_calls,
       SUM(outcome = 'NO_SUPPORT') AS no_support_calls,
       SUM(outcome = 'STATUS_REDIRECT') AS status_redirect_calls,
       SUM(outcome IN ('PROVIDER_ERROR','PROVIDER_QUOTA','TIMEOUT','ERROR')) AS failed_calls,
       COALESCE(SUM(total_tokens), 0) AS total_tokens
      FROM chat_usage_log
     WHERE kind = 'CHAT'`
  );
  const [[docStats]] = await db.query(
    `SELECT
       SUM(indexing_status = 'INDEXED') AS indexed_versions,
       SUM(indexing_status = 'FAILED') AS failed_versions,
       SUM(indexing_status IN ('UPLOADED','PROCESSING')) AS pending_versions
      FROM knowledge_document_version`
  );

  return {
    totalCalls: Number(totals?.total_calls ?? 0),
    answeredCalls: Number(totals?.answered_calls ?? 0),
    noSupportCalls: Number(totals?.no_support_calls ?? 0),
    statusRedirectCalls: Number(totals?.status_redirect_calls ?? 0),
    failedCalls: Number(totals?.failed_calls ?? 0),
    totalTokens: Number(totals?.total_tokens ?? 0),
    indexedVersions: Number(docStats?.indexed_versions ?? 0),
    failedVersions: Number(docStats?.failed_versions ?? 0),
    pendingVersions: Number(docStats?.pending_versions ?? 0),
  };
}
