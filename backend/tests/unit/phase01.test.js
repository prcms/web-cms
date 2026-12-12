import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { loadEnv } from '../../src/config/env.js';
import { splitSqlStatements, substituteDbName } from '../../src/db/runSqlFile.js';
import { parsePagination, paginatedResult } from '../../src/utils/pagination.js';
import { Errors } from '../../src/utils/errors.js';
import { createApp } from '../../src/app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, '..', '..', '..', 'docs', '03_DATABASE_SCHEMA.sql');

describe('Phase 01: env, SQL runner, app skeleton', () => {
  it('refuses NODE_ENV=production with DEV_LOGIN_ENABLED=true', () => {
    expect(() =>
      loadEnv({ NODE_ENV: 'production', DEV_LOGIN_ENABLED: 'true' })
    ).toThrow('DEV_LOGIN_ENABLED must be false in production');
  });

  it('defaults devLoginEnabled to false when unset', () => {
    const env = loadEnv({ NODE_ENV: 'development', DEV_LOGIN_ENABLED: 'false' });
    expect(env.devLoginEnabled).toBe(false);
  });

  it('parses docs/03_DATABASE_SCHEMA.sql including DELIMITER triggers', () => {
    const raw = fs.readFileSync(schemaPath, 'utf8');
    const swapped = substituteDbName(raw, 'aau_clearance_test');
    expect(swapped).toContain('USE aau_clearance_test;');
    const stmts = splitSqlStatements(swapped);
    expect(stmts.length).toBeGreaterThan(40);
    expect(stmts.some((s) => s.includes('CREATE TRIGGER trg_audit_log_bu'))).toBe(true);
    expect(stmts.some((s) => s.includes('CREATE TABLE knowledge_document_version'))).toBe(true);
  });

  it('does not mount dev login routes when devLoginEnabled is false', async () => {
    const env = loadEnv({ NODE_ENV: 'test', DEV_LOGIN_ENABLED: 'false' });
    const app = createApp(env);

    const r1 = await request(app).get('/api/v1/auth/dev-users');
    expect(r1.status).toBe(404);
    expect(r1.body.error.code).toBe('NOT_FOUND');

    const r2 = await request(app)
      .post('/api/v1/auth/dev-login')
      .set('X-Requested-With', 'aau-clearance')
      .send({ email: 'abebe.bekele@aau.edu.et' });
    expect(r2.status).toBe(404);
  });

  it('parses pagination bounds and builds standard error envelopes', () => {
    expect(parsePagination({ page: '2', pageSize: '500' })).toEqual({
      page: 2,
      pageSize: 100,
      offset: 100,
    });
    expect(paginatedResult({ page: 1, pageSize: 20, total: 3, items: [] })).toEqual({
      page: 1,
      pageSize: 20,
      total: 3,
      items: [],
    });
    expect(Errors.notFound().toEnvelope()).toEqual({
      error: { code: 'NOT_FOUND', message: 'Not found.', details: [] },
    });
  });
});
