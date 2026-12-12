import fs from 'node:fs';
import mysql from 'mysql2/promise';

/**
 * Splits a MySQL script containing `DELIMITER` directives (such as triggers in
 * docs/03_DATABASE_SCHEMA.sql) into individual executable SQL statements.
 */
export function splitSqlStatements(sqlText) {
  const statements = [];
  let delimiter = ';';
  let buffer = '';

  const lines = sqlText.replace(/\r\n/g, '\n').split('\n');
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('--')) {
      continue;
    }

    const delimMatch = trimmed.match(/^DELIMITER\s+(\S+)$/i);
    if (delimMatch) {
      if (buffer.trim()) {
        statements.push(buffer.trim());
        buffer = '';
      }
      delimiter = delimMatch[1];
      continue;
    }

    buffer += (buffer ? '\n' : '') + rawLine;

    while (buffer.trimEnd().endsWith(delimiter)) {
      const endTrimmed = buffer.trimEnd();
      const stmt = endTrimmed.slice(0, endTrimmed.length - delimiter.length).trim();
      if (stmt) {
        statements.push(stmt);
      }
      buffer = '';
      break;
    }
  }

  if (buffer.trim()) {
    statements.push(buffer.trim());
  }

  return statements;
}

/**
 * Replaces the default schema database token `aau_clearance` with target `dbName`.
 */
export function substituteDbName(sqlText, dbName) {
  if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
    throw new Error(`Invalid database name: ${dbName}`);
  }
  if (dbName === 'aau_clearance') return sqlText;
  return sqlText.replace(/\baau_clearance\b/g, dbName);
}

export async function runSqlFile({ host, port, user, password, dbName, sqlFilePath }) {
  const raw = fs.readFileSync(sqlFilePath, 'utf8');
  const sql = substituteDbName(raw, dbName);
  const statements = splitSqlStatements(sql);

  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    allowPublicKeyRetrieval: true,
    timezone: '+00:00',
    charset: 'utf8mb4',
  });

  try {
    for (const stmt of statements) {
      await conn.query(stmt);
    }
  } finally {
    await conn.end();
  }
}

export async function runSchemaIfEmpty({ host, port, user, password, dbName, sqlFilePath }) {
  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    allowPublicKeyRetrieval: true,
    timezone: '+00:00',
  });

  try {
    const [rows] = await conn.query(
      'SELECT COUNT(*) AS cnt FROM information_schema.tables WHERE table_schema = ?',
      [dbName]
    );
    const tableCount = Number(rows[0]?.cnt ?? 0);
    if (tableCount > 0) {
      return { alreadyInitialized: true, tableCount };
    }
  } finally {
    await conn.end();
  }

  await runSqlFile({ host, port, user, password, dbName, sqlFilePath });
  return { alreadyInitialized: false, tableCount: 0 };
}
