import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { loadEnv } from '../../src/config/env.js';
import { FORM_TYPE_CODE, ROLE_CODE, TASK_STATUS } from '../../src/config/constants.js';
import { resolveWorkflowRoute } from '../../src/engine/routeResolver.js';
import { assertStudentFormEligibility } from '../../src/engine/index.js';
import { assertAllowedTransition } from '../../src/engine/transitions.js';
import { arePrecedingTasksApproved, findNextWaitingTask } from '../../src/engine/taskLifecycle.js';
import { deriveTaskDisplayState, toRouteDotState } from '../../src/engine/displayState.js';
import { computeReturnLimitDate } from '../../src/engine/deadlines.js';
import { formatRequestReference } from '../../src/engine/reference.js';
import { validateFieldData } from '../../src/engine/fieldValidation.js';
import { createApp } from '../../src/app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendSrc = path.resolve(__dirname, '..', '..', 'src');

const SAMPLE_OFFICES = [
  { office_id: 1, college_id: null, office_type_id: 4, department_id: null, scope_type: 'CROSS_COLLEGE', title_en: 'Kennedy Library', status: 'ACTIVE' },
  { office_id: 2, college_id: 1, office_type_id: 1, department_id: 10, scope_type: 'COLLEGE', title_en: 'Department Office · Information Science', status: 'ACTIVE' },
  { office_id: 3, college_id: 1, office_type_id: 5, department_id: null, scope_type: 'COLLEGE', title_en: 'Student Services', status: 'ACTIVE' },
  { office_id: 4, college_id: 1, office_type_id: 4, department_id: null, scope_type: 'COLLEGE', title_en: 'College Library Office', status: 'ACTIVE' },
  { office_id: 5, college_id: 1, office_type_id: 7, department_id: null, scope_type: 'COLLEGE', title_en: 'Financial Services', status: 'ACTIVE' },
  { office_id: 6, college_id: 1, office_type_id: 12, department_id: null, scope_type: 'COLLEGE', title_en: 'Registrar Office', status: 'ACTIVE' },
  { office_id: 7, college_id: 2, office_type_id: 1, department_id: 20, scope_type: 'COLLEGE', title_en: 'Department Office · Sociology', status: 'ACTIVE' },
  { office_id: 8, college_id: 2, office_type_id: 5, department_id: null, scope_type: 'COLLEGE', title_en: 'Student Services', status: 'ACTIVE' },
  { office_id: 9, college_id: 2, office_type_id: 12, department_id: null, scope_type: 'COLLEGE', title_en: 'Registrar Office', status: 'ACTIVE' },
];

const SAMPLE_CCS = [
  { scope_id: 1, office_id: 1, form_type_id: 3, office_type_id: 4, applies_to: 'ALL_COLLEGES', campus: null, status: 'ACTIVE' },
  { scope_id: 2, office_id: 1, form_type_id: 4, office_type_id: 4, applies_to: 'ALL_COLLEGES', campus: null, status: 'ACTIVE' },
  { scope_id: 3, office_id: 1, form_type_id: 1, office_type_id: 4, applies_to: 'CAMPUS', campus: '6 Kilo', status: 'ACTIVE' },
];

const UG_STAGES = [
  { stage_id: 1, sequence_no: 1, office_type_id: 1, office_type_code: 'DEPARTMENT', is_department_scoped: 1, condition_type: 'ALWAYS', default_office_title: 'Department', default_role_title: 'Department Officer' },
  { stage_id: 2, sequence_no: 2, office_type_id: 5, office_type_code: 'STUDENT_SERVICES', is_department_scoped: 0, condition_type: 'ALWAYS', default_office_title: 'Student Services', default_role_title: 'Student Services Officer' },
  { stage_id: 3, sequence_no: 3, office_type_id: 4, office_type_code: 'LIBRARY', is_department_scoped: 0, condition_type: 'ALWAYS', default_office_title: 'Library', default_role_title: 'Library Officer' },
  { stage_id: 4, sequence_no: 4, office_type_id: 7, office_type_code: 'FINANCIAL_SERVICES', is_department_scoped: 0, condition_type: 'STUDENT_FLAG', condition_field: 'is_foreign', condition_value: 'true', default_office_title: 'Financial Services', default_role_title: 'Finance Officer' },
  { stage_id: 5, sequence_no: 5, office_type_id: 12, office_type_code: 'REGISTRAR', is_department_scoped: 0, condition_type: 'ALWAYS', default_office_title: 'Registrar', default_role_title: 'Registrar Officer' },
];

describe('Phase 04: generic workflow engine & architecture invariants', () => {
  it('T-WF-02 & T-WF-03: resolves CNCS non-foreign, CNCS foreign, 6 Kilo local Kennedy, and cross-college Graduate', () => {
    const cncsLocal = {
      college: { collegeId: 1, campus: 'Arat Kilo' },
      departmentId: 10,
      isForeign: false,
      sponsorshipStatus: 'GOVERNMENT_SPONSORED',
    };
    const r1 = resolveWorkflowRoute({
      stages: UG_STAGES,
      formTypeId: 1,
      student: cncsLocal,
      offices: SAMPLE_OFFICES,
      crossCollegeScopes: SAMPLE_CCS,
    });
    expect(r1[0].officeId).toBe(2);
    expect(r1[2].officeTitle).toBe('College Library Office');
    expect(r1[2].isCrossCollege).toBe(false);
    expect(r1[3].applies).toBe(false);
    expect(r1[3].state).toBe('NOT_APPLICABLE');

    const cncsForeign = { ...cncsLocal, isForeign: true, sponsorshipStatus: 'FOREIGN' };
    const r2 = resolveWorkflowRoute({
      stages: UG_STAGES,
      formTypeId: 1,
      student: cncsForeign,
      offices: SAMPLE_OFFICES,
      crossCollegeScopes: SAMPLE_CCS,
    });
    expect(r2[3].applies).toBe(true);
    expect(r2[3].officeId).toBe(5);

    const sixKiloStudent = {
      college: { collegeId: 2, campus: '6 Kilo' },
      departmentId: 20,
      isForeign: false,
      sponsorshipStatus: 'GOVERNMENT_SPONSORED',
    };
    const r3 = resolveWorkflowRoute({
      stages: UG_STAGES,
      formTypeId: 1,
      student: sixKiloStudent,
      offices: SAMPLE_OFFICES,
      crossCollegeScopes: SAMPLE_CCS,
    });
    expect(r3[2].officeTitle).toBe('Kennedy Library');
    expect(r3[2].isCrossCollege).toBe(false);

    const gradStage = [{ stage_id: 30, sequence_no: 3, office_type_id: 4, office_type_code: 'LIBRARY', is_department_scoped: 0, condition_type: 'ALWAYS', default_office_title: 'Library', default_role_title: 'Library Officer' }];
    const r4 = resolveWorkflowRoute({
      stages: gradStage,
      formTypeId: 3,
      student: cncsLocal,
      offices: SAMPLE_OFFICES,
      crossCollegeScopes: SAMPLE_CCS,
    });
    expect(r4[0].officeTitle).toBe('Kennedy Library');
    expect(r4[0].isCrossCollege).toBe(true);
  });

  it('T-WF-01: enforces BR-052 own college & modality eligibility', () => {
    const ugRegular = { level: 'UNDERGRADUATE', modality: 'REGULAR' };
    expect(() => assertStudentFormEligibility(ugRegular, FORM_TYPE_CODE.UNDERGRADUATE)).not.toThrow();
    expect(() => assertStudentFormEligibility(ugRegular, FORM_TYPE_CODE.LOST_ID)).not.toThrow();
    expect(() => assertStudentFormEligibility(ugRegular, FORM_TYPE_CODE.EVENING)).toThrowError(
      /evening/i
    );
    expect(() => assertStudentFormEligibility(ugRegular, FORM_TYPE_CODE.GRADUATE)).toThrowError(
      /graduate/i
    );
  });

  it('T-WF-04 & T-WF-05: enforces sequential progression, transition rules, and derived display states', () => {
    const tasks = [
      { task_id: 1, sequence_no: 1, task_status: TASK_STATUS.APPROVED },
      { task_id: 2, sequence_no: 2, task_status: TASK_STATUS.PENDING },
      { task_id: 3, sequence_no: 3, task_status: TASK_STATUS.WAITING },
    ];
    expect(arePrecedingTasksApproved(tasks, 2)).toBe(true);
    expect(arePrecedingTasksApproved(tasks, 3)).toBe(false);
    expect(findNextWaitingTask(tasks).task_id).toBe(3);

    const transitions = [
      { entity_type: 'TASK', from_status: 'PENDING', action: 'APPROVE', to_status: 'APPROVED', actor_kind: 'OFFICER' },
    ];
    expect(
      assertAllowedTransition(transitions, {
        entityType: 'TASK',
        fromStatus: 'PENDING',
        action: 'APPROVE',
        actorKind: 'OFFICER',
      })
    ).toBe('APPROVED');
    expect(() =>
      assertAllowedTransition(transitions, {
        entityType: 'TASK',
        fromStatus: 'WAITING',
        action: 'APPROVE',
        actorKind: 'OFFICER',
      })
    ).toThrowError();

    expect(deriveTaskDisplayState({ task_status: 'PENDING', overdue_at: '2026-12-10', round_no: 1 })).toBe('OVERDUE');
    expect(deriveTaskDisplayState({ task_status: 'PENDING', overdue_at: null, round_no: 2 })).toBe('RESUBMITTED');
    expect(toRouteDotState('WAITING')).toBe('NOT_STARTED');
    expect(toRouteDotState('SKIPPED')).toBe('NOT_APPLICABLE');
  });

  it('validates dynamic form_field_definition rules including required_when, deadlines, and reference formatting', () => {
    const defs = [
      { field_key: 'last_class_date', label_en: 'Last class date', source: 'INPUT', input_type: 'DATE', is_required: 1 },
      {
        field_key: 'withdrawal_reason',
        label_en: 'Reason',
        source: 'INPUT',
        input_type: 'SELECT',
        is_required: 1,
        options: [{ value: 'EMPLOYMENT', label: 'Employment' }, { value: 'OTHER', label: 'Other' }],
      },
      {
        field_key: 'withdrawal_note',
        label_en: 'Explain briefly',
        source: 'INPUT',
        input_type: 'TEXTAREA',
        is_required: 0,
        required_when: { field: 'withdrawal_reason', equals: 'OTHER' },
        max_length: 20,
      },
    ];

    const errs = validateFieldData(defs, { last_class_date: '2026-12-01', withdrawal_reason: 'OTHER' });
    expect(errs.map((e) => e.field)).toContain('withdrawal_note');

    const ok = validateFieldData(defs, {
      last_class_date: '2026-12-01',
      withdrawal_reason: 'OTHER',
      withdrawal_note: 'Family relocation',
    });
    expect(ok).toHaveLength(0);

    expect(
      computeReturnLimitDate(
        { return_limit_days: 14, return_limit_field: 'last_class_date' },
        { last_class_date: '2026-12-01' }
      )
    ).toBe('2026-12-15');
    expect(computeReturnLimitDate({ return_limit_days: null, return_limit_field: null }, {})).toBeNull();
    expect(formatRequestReference(2026, 'UG', 42)).toBe('2026-UG-000042');
  });

  it('serves GET /forms/suggest for students and refuses non-student roles', async () => {
    const env = loadEnv({ NODE_ENV: 'test', DEV_LOGIN_ENABLED: 'false' });
    const studentSession = (req, _res, next) => {
      req.auth = { userId: 101, roleCodes: [ROLE_CODE.STUDENT], assignments: [] };
      next();
    };
    const appStudent = createApp(env, { sessionMiddleware: studentSession });
    const res = await request(appStudent).get(
      '/api/v1/forms/suggest?level=UNDERGRADUATE&modality=EVENING'
    );
    expect(res.status).toBe(200);
    expect(res.body.typeCode).toBe('EVENING');

    const adminSession = (req, _res, next) => {
      req.auth = { userId: 1, roleCodes: [ROLE_CODE.COLLEGE_ADMIN], assignments: [] };
      next();
    };
    const appAdmin = createApp(env, { sessionMiddleware: adminSession });
    const denied = await request(appAdmin).get(
      '/api/v1/forms/suggest?level=UNDERGRADUATE&modality=REGULAR'
    );
    expect(denied.status).toBe(403);
  });

  it('Acceptance Check 4: no file in backend/src/engine or backend/src/services imports express', () => {
    for (const folder of ['engine', 'services']) {
      const dir = path.join(backendSrc, folder);
      const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
      expect(files.length).toBeGreaterThan(0);
      for (const f of files) {
        const content = fs.readFileSync(path.join(dir, f), 'utf8');
        expect(content, `${folder}/${f} must not import express`).not.toMatch(
          /from\s+['"]express['"]|require\(['"]express['"]\)/
        );
      }
    }
  });
});
