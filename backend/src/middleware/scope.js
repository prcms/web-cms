import { ROLE_CODE } from '../config/constants.js';
import { Errors } from '../utils/errors.js';

/**
 * Scope enforcement helpers (BR-002, FR-006).
 * Out-of-scope records always return 404 NOT_FOUND so existence is never revealed.
 */
export function assertOwnStudent(auth, targetStudentId) {
  if (!auth || Number(auth.userId) !== Number(targetStudentId)) {
    throw Errors.notFound();
  }
}

export function assertOwnCollege(auth, targetCollegeId) {
  if (!auth) throw Errors.notFound();
  if (auth.roleCodes.includes(ROLE_CODE.SYSTEM_ADMIN)) return;
  const hasCollege = auth.assignments.some(
    (a) => a.college_id !== null && Number(a.college_id) === Number(targetCollegeId)
  );
  if (!hasCollege) {
    throw Errors.notFound();
  }
}

export function assertOwnOffice(auth, targetOfficeId) {
  if (!auth) throw Errors.notFound();
  const hasOffice = auth.assignments.some(
    (a) => a.office_id !== null && Number(a.office_id) === Number(targetOfficeId)
  );
  if (!hasOffice) {
    throw Errors.notFound();
  }
}
