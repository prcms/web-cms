import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getEnv } from '../config/env.js';
import { getPool } from '../db/pool.js';

/**
 * Durable file storage adapter behind one interface (05_PROJECT_STRUCTURE.md §2).
 * Supports STORAGE_DRIVER=local (disk) and STORAGE_DRIVER=database (stored_file_blob).
 * Never imports Express.
 */
export function computeSha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export function sanitizeFilename(name = 'upload') {
  return path.basename(name).replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 180) || 'upload';
}

export async function saveUploadedFile(
  {
    purpose,
    requestId = null,
    paymentId = null,
    requirementKey = null,
    uploadedBy,
    originalName,
    mimeType,
    buffer,
    replacesFileId = null,
  },
  { db = getPool(), env = getEnv() } = {}
) {
  const checksum = computeSha256(buffer);
  const safeName = sanitizeFilename(originalName);
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeName}`;
  const subdir = purpose.toLowerCase();
  const relPath = path.posix.join(subdir, uniqueName);

  let versionNo = 1;
  if (replacesFileId) {
    const [[prev]] = await db.query(
      'SELECT version_no FROM uploaded_file WHERE file_id = ? LIMIT 1',
      [replacesFileId]
    );
    if (prev) versionNo = Number(prev.version_no) + 1;
    await db.query('UPDATE uploaded_file SET is_current = 0 WHERE file_id = ?', [replacesFileId]);
  }

  if (env.STORAGE_DRIVER === 'local') {
    const absDir = path.resolve(env.STORAGE_DIR, subdir);
    await fs.mkdir(absDir, { recursive: true });
    await fs.writeFile(path.join(absDir, uniqueName), buffer);
  }

  const [res] = await db.query(
    `INSERT INTO uploaded_file
       (purpose, request_id, payment_id, requirement_key, uploaded_by, original_name,
        stored_path, mime_type, size_bytes, checksum_sha256, version_no, replaces_file_id, is_current)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    [
      purpose,
      requestId,
      paymentId,
      requirementKey,
      uploadedBy,
      safeName,
      relPath,
      mimeType,
      buffer.length,
      checksum,
      versionNo,
      replacesFileId,
    ]
  );

  const fileId = Number(res.insertId);
  if (env.STORAGE_DRIVER === 'database') {
    await db.query(
      'INSERT INTO stored_file_blob (file_id, content) VALUES (?, ?)',
      [fileId, buffer]
    );
  }

  return {
    fileId,
    originalName: safeName,
    mimeType,
    sizeBytes: buffer.length,
    checksumSha256: checksum,
    versionNo,
    isCurrent: true,
    url: `/api/v1/files/${fileId}`,
  };
}

export async function readStoredFileBytes(fileRow, { db = getPool(), env = getEnv() } = {}) {
  if (env.STORAGE_DRIVER === 'database') {
    const [[blob]] = await db.query(
      'SELECT content FROM stored_file_blob WHERE file_id = ? LIMIT 1',
      [fileRow.file_id]
    );
    if (blob?.content) return blob.content;
  }
  const absPath = path.resolve(env.STORAGE_DIR, fileRow.stored_path);
  return fs.readFile(absPath);
}
