import { describe, expect, it } from 'vitest';
import { FORM_TYPE_CODE, MODALITY, STUDY_LEVEL } from '../../src/config/constants.js';
import { assertStudentFormEligibility } from '../../src/engine/index.js';
import { resolveWorkflowRoute } from '../../src/engine/routeResolver.js';
import { validateFieldData } from '../../src/engine/fieldValidation.js';
import { computeReturnLimitDate } from '../../src/engine/deadlines.js';
import { deriveScopeTag } from '../../src/modules/office/service.js';

describe('Phase 08: Evening & Graduate eligibility, conditional fields, return limit, and Kennedy dual-scope', () => {
  it('enforces BR-052 eligibility for EVENING and GRADUATE students', () => {
    const eveningStudent = { level: STUDY_LEVEL.UNDERGRADUATE, modality: MODALITY.EVENING };
    const gradStudent = { level: STUDY_LEVEL.GRADUATE, modality: MODALITY.REGULAR };

    expect(() => assertStudentFormEligibility(eveningStudent, FORM_TYPE_CODE.EVENING)).not.toThrow();
    expect(() => assertStudentFormEligibility(eveningStudent, FORM_TYPE_CODE.UNDERGRADUATE)).toThrow();

    expect(() => assertStudentFormEligibility(gradStudent, FORM_TYPE_CODE.GRADUATE)).not.toThrow();
    expect(() => assertStudentFormEligibility(gradStudent, FORM_TYPE_CODE.EVENING)).toThrow();
  });

  it('requires withdrawal_reason on GRADUATE only when clearance_trigger is WITHDRAWAL (DC-11, DC-30)', () => {
    const fieldDefs = [
      { field_key: 'clearance_trigger', label_en: 'Clearance trigger', source: 'INPUT', is_required: 1 },
      { field_key: 'trigger_date', label_en: 'Effective date', source: 'INPUT', is_required: 1 },
      { field_key: 'thesis_status', label_en: 'Thesis status', source: 'INPUT', is_required: 1 },
      {
        field_key: 'withdrawal_reason',
        label_en: 'Reason for withdrawal',
        source: 'INPUT',
        is_required: 0,
        required_when: { field: 'clearance_trigger', equals: 'WITHDRAWAL' },
      },
    ];

    expect(
      validateFieldData(fieldDefs, {
        clearance_trigger: 'GRADUATION',
        trigger_date: '2027-01-10',
        thesis_status: 'DEFENDED_DEPOSITED',
      })
    ).toEqual([]);

    const missingReason = validateFieldData(fieldDefs, {
      clearance_trigger: 'WITHDRAWAL',
      trigger_date: '2027-01-10',
      thesis_status: 'NOT_COMPLETED_WITHDRAWING',
    });
    expect(missingReason.some((e) => e.field === 'withdrawal_reason')).toBe(true);

    expect(
      computeReturnLimitDate(
        { return_limit_days: 14, return_limit_field: 'trigger_date' },
        { trigger_date: '2027-01-10' }
      )
    ).toBe('2027-01-24');
  });

  it('routes 6 Kilo Evening Library to Kennedy (LOCAL) and CNCS Graduate Library to Kennedy (CROSS_COLLEGE)', () => {
    const offices = [
      {
        office_id: 10,
        college_id: 1,
        office_type_id: 4,
        department_id: null,
        scope_type: 'COLLEGE',
        status: 'ACTIVE',
        title_en: 'CNCS Library',
      },
      {
        office_id: 99,
        college_id: null,
        office_type_id: 4,
        department_id: null,
        scope_type: 'CROSS_COLLEGE',
        status: 'ACTIVE',
        title_en: 'Kennedy Library',
      },
    ];
    const ccs = [
      { office_id: 99, form_type_id: 2, office_type_id: 4, applies_to: 'CAMPUS', campus: '6 Kilo', status: 'ACTIVE' },
      { office_id: 99, form_type_id: 3, office_type_id: 4, applies_to: 'ALL_COLLEGES', campus: null, status: 'ACTIVE' },
    ];
    const stages = [
      {
        stage_id: 1,
        sequence_no: 2,
        office_type_id: 4,
        office_type_code: 'LIBRARY',
        default_office_title: 'Library',
        default_role_title: 'Library Officer',
        condition_type: 'ALWAYS',
      },
    ];

    // CNCS (Arat Kilo) Evening -> CNCS local library
    const cncsEvening = resolveWorkflowRoute({
      stages,
      formTypeId: 2,
      student: { college: { collegeId: 1, campus: 'Arat Kilo' } },
      offices,
      crossCollegeScopes: ccs,
    });
    expect(cncsEvening[0].officeId).toBe(10);

    // CSS (6 Kilo) Evening -> Kennedy Library (LOCAL tag)
    const cssEvening = resolveWorkflowRoute({
      stages,
      formTypeId: 2,
      student: { college: { collegeId: 2, campus: '6 Kilo' } },
      offices,
      crossCollegeScopes: ccs,
    });
    expect(cssEvening[0].officeId).toBe(99);
    expect(
      deriveScopeTag({ officeScopeType: 'CROSS_COLLEGE', collegeCampus: '6 Kilo', typeCode: 'EVENING' })
    ).toBe('LOCAL');

    // CNCS Graduate -> Kennedy Library (CROSS_COLLEGE tag, BR-024/FR-047)
    const cncsGrad = resolveWorkflowRoute({
      stages,
      formTypeId: 3,
      student: { college: { collegeId: 1, campus: 'Arat Kilo' } },
      offices,
      crossCollegeScopes: ccs,
    });
    expect(cncsGrad[0].officeId).toBe(99);
    expect(
      deriveScopeTag({ officeScopeType: 'CROSS_COLLEGE', collegeCampus: 'Arat Kilo', typeCode: 'GRADUATE' })
    ).toBe('CROSS_COLLEGE');
  });
});
