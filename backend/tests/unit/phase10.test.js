import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { loadEnv } from '../../src/config/env.js';
import { ROLE_CODE } from '../../src/config/constants.js';
import { parseAndValidateCsv } from '../../src/services/importService.js';
import {
  deleteFromFileSearch,
  generateGroundedAnswer,
  uploadToFileSearch,
} from '../../src/services/geminiService.js';
import {
  validatePlatformSettingsPayload,
  validateWorkflowStagesForPublish,
} from '../../src/modules/admin/service.js';
import { createApp } from '../../src/app.js';

describe('Phase 10: CSV import, workflow BR-015, Gemini File Search (mocked), and System Admin RBAC', () => {
  it('validates STUDENTS CSV rows including @aau.edu.et domain, sponsorship_status -> isForeign (FR-053), and academic_status', () => {
    const csv = [
      'university_email,full_name,student_number,college_code,program_name,level,modality,sponsorship_status,academic_status',
      'valid.student@aau.edu.et,Valid Student,UGR/9001/15,CNCS,Information Science,UNDERGRADUATE,REGULAR,FOREIGN,ACTIVE',
      'bad@gmail.com,Bad Domain,UGR/9002/15,CNCS,Information Science,UNDERGRADUATE,REGULAR,GOVERNMENT_SPONSORED,ACTIVE',
    ].join('\n');

    const res = parseAndValidateCsv('STUDENTS', csv);
    expect(res.totalRows).toBe(2);
    expect(res.validRows).toHaveLength(1);
    expect(res.validRows[0].isForeign).toBe(1);
    expect(res.errors).toHaveLength(1);
    expect(res.errors[0].fieldName).toBe('university_email');
  });

  it('refuses workflow publish when REGISTRAR is not locked last (BR-015) and enforces overdue > reminder', () => {
    const bad = validateWorkflowStagesForPublish([
      { sequence_no: 1, office_type_code: 'DEPARTMENT', is_locked_last: 0 },
      { sequence_no: 2, office_type_code: 'LIBRARY', is_locked_last: 0 },
    ]);
    expect(bad.valid).toBe(false);

    const good = validateWorkflowStagesForPublish([
      { sequence_no: 1, office_type_code: 'DEPARTMENT', is_locked_last: 0 },
      { sequence_no: 2, office_type_code: 'REGISTRAR', is_locked_last: 1 },
    ]);
    expect(good.valid).toBe(true);

    expect(() =>
      validatePlatformSettingsPayload({ reminderAfterDays: 4, overdueAfterDays: 3 })
    ).toThrowError(/Overdue threshold/i);
  });

  it('supports mocked Gemini File Search upload/delete and Interactions API backoff on HTTP 429 (T-AI-02, T-AI-06)', async () => {
    const mockClient = {
      fileSearchStores: {
        uploadToFileSearchStore: vi.fn().mockResolvedValue({
          name: 'operations/op-1',
          done: true,
          response: { documentName: 'fileSearchStores/store1/documents/doc1' },
        }),
        documents: {
          delete: vi.fn().mockResolvedValue({}),
        },
      },
      interactions: {
        create: vi
          .fn()
          .mockRejectedValueOnce(Object.assign(new Error('Rate limited'), { status: 429 }))
          .mockResolvedValueOnce({
            outputs: [{ type: 'text', text: 'Submit your form within 14 days.' }],
            citations: [{ title: 'AAU Clearance Policy 2026' }],
            usage: { input_tokens: 50, output_tokens: 20, total_tokens: 70 },
          }),
      },
    };
    const fakeEnv = {
      GEMINI_API_KEY: 'test-key-not-real',
      GEMINI_MODEL: 'gemini-3.5-flash-lite',
      GEMINI_FILE_SEARCH_STORE: 'fileSearchStores/store1',
    };

    const up = await uploadToFileSearch(
      { filePath: '/tmp/guide.pdf', displayName: 'Guide v1', mimeType: 'application/pdf' },
      { env: fakeEnv, client: mockClient }
    );
    expect(up.done).toBe(true);
    expect(up.documentName).toBe('fileSearchStores/store1/documents/doc1');

    const del = await deleteFromFileSearch(up.documentName, { env: fakeEnv, client: mockClient });
    expect(del.deleted).toBe(true);

    const ans = await generateGroundedAnswer(
      { questionText: 'What is the clearance return window?', baseDelayMs: 1 },
      { env: fakeEnv, client: mockClient }
    );
    expect(mockClient.interactions.create).toHaveBeenCalledTimes(2);
    expect(ans.answerText).toMatch(/14 days/);
    expect(ans.citations[0].title).toBe('AAU Clearance Policy 2026');
  });

  it('blocks non-System-Admin roles from /admin/* and /admin/knowledge-documents (T-AI-02)', async () => {
    const env = loadEnv({ NODE_ENV: 'test', DEV_LOGIN_ENABLED: 'false' });
    const collegeSession = (req, _res, next) => {
      req.auth = { userId: 33, roleCodes: [ROLE_CODE.COLLEGE_ADMIN], assignments: [] };
      next();
    };
    const app = createApp(env, { sessionMiddleware: collegeSession });

    expect((await request(app).get('/api/v1/admin/dashboard')).status).toBe(403);
    expect((await request(app).get('/api/v1/admin/knowledge-documents')).status).toBe(403);
    expect((await request(app).get('/api/v1/admin/ai-usage')).status).toBe(403);
  });
});
