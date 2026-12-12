import path from 'node:path';
import { getEnv } from '../config/env.js';
import { getPool } from '../db/pool.js';
import { configService } from '../services/configService.js';
import {
  uploadToFileSearch,
  pollFileSearchOperation,
} from '../services/geminiService.js';
import { toMysqlDatetime } from '../utils/dates.js';

/**
 * Indexes an approved knowledge document version into Gemini File Search (FR-133, BR-075).
 * Transitions UPLOADED -> PROCESSING -> INDEXED (or FAILED).
 */
export async function indexKnowledgeVersion(
  versionId,
  { db = getPool(), env = getEnv(), geminiClient = null } = {}
) {
  const [[ver]] = await db.query(
    `SELECT kdv.*, uf.stored_path, uf.mime_type
       FROM knowledge_document_version kdv
       JOIN uploaded_file uf ON uf.file_id = kdv.original_file_id
      WHERE kdv.version_id = ?
      LIMIT 1`,
    [versionId]
  );
  if (!ver || ver.approval_status !== 'APPROVED') return null;

  const now = toMysqlDatetime(new Date());
  const absPath = path.resolve(env.STORAGE_DIR, ver.stored_path);

  await db.query(
    `UPDATE knowledge_document_version
        SET indexing_status = 'PROCESSING',
            indexing_attempts = indexing_attempts + 1,
            indexing_started_at = COALESCE(indexing_started_at, ?),
            last_attempt_at = ?,
            indexing_error = NULL
      WHERE version_id = ?`,
    [now, now, versionId]
  );

  try {
    const uploadRes = await uploadToFileSearch(
      {
        filePath: absPath,
        displayName: ver.display_name,
        mimeType: ver.mime_type,
      },
      { env, client: geminiClient }
    );

    let done = uploadRes.done;
    let documentName = uploadRes.documentName;
    if (!done && uploadRes.operationName) {
      const polled = await pollFileSearchOperation(uploadRes.operationName, {
        env,
        client: geminiClient,
      });
      done = polled.done;
      if (polled.error) throw new Error(polled.error);
      if (polled.documentName) documentName = polled.documentName;
    }

    if (done && documentName) {
      const indexedAt = toMysqlDatetime(new Date());
      await db.query(
        `UPDATE knowledge_document_version
            SET indexing_status = 'INDEXED',
                gemini_store_name = ?,
                gemini_document_name = ?,
                gemini_operation_name = ?,
                indexed_at = ?,
                indexing_error = NULL
          WHERE version_id = ?`,
        [uploadRes.storeName, documentName, uploadRes.operationName, indexedAt, versionId]
      );
      return { versionId: Number(versionId), indexingStatus: 'INDEXED', documentName };
    }

    await db.query(
      `UPDATE knowledge_document_version
          SET gemini_store_name = ?, gemini_operation_name = ?
        WHERE version_id = ?`,
      [uploadRes.storeName, uploadRes.operationName, versionId]
    );
    return { versionId: Number(versionId), indexingStatus: 'PROCESSING' };
  } catch (err) {
    await db.query(
      `UPDATE knowledge_document_version
          SET indexing_status = 'FAILED', indexing_error = ?
        WHERE version_id = ?`,
      [String(err.message || 'Indexing failed').slice(0, 500), versionId]
    );
    return { versionId: Number(versionId), indexingStatus: 'FAILED', error: err.message };
  }
}

export async function runAiIndexingSweep({ db = getPool(), env = getEnv(), geminiClient = null } = {}) {
  const maxRetries = Number((await configService.get('knowledge.index_retry_limit', { db })) ?? 3);
  const [rows] = await db.query(
    `SELECT version_id
       FROM knowledge_document_version
      WHERE approval_status = 'APPROVED'
        AND indexing_status IN ('UPLOADED','PROCESSING','FAILED')
        AND indexing_attempts < ?
      ORDER BY version_id ASC
      LIMIT 10`,
    [maxRetries]
  );

  const results = [];
  for (const r of rows) {
    results.push(await indexKnowledgeVersion(r.version_id, { db, env, geminiClient }));
  }
  return results;
}
