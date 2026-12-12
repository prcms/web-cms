import { describe, expect, it } from 'vitest';
import { hasAllowedRole, OFFICE_ROLE_CODES } from '../../src/auth/RoleGuard.jsx';

describe('Phase 02 frontend RoleGuard helpers', () => {
  it('never includes supervisors or students in OFFICE_ROLE_CODES (BR-007, FR-017)', () => {
    expect(OFFICE_ROLE_CODES).not.toContain('ROLE_COLLEGE_ADMIN');
    expect(OFFICE_ROLE_CODES).not.toContain('ROLE_SYSTEM_ADMIN');
    expect(OFFICE_ROLE_CODES).not.toContain('ROLE_STUDENT');
    expect(OFFICE_ROLE_CODES).toContain('ROLE_REGISTRAR_OFFICER');
  });

  it('denies students access to office, college, and admin routes', () => {
    const student = {
      primaryRoleCode: 'ROLE_STUDENT',
      assignments: [{ roleCode: 'ROLE_STUDENT' }],
    };
    expect(hasAllowedRole(student, ['ROLE_STUDENT'])).toBe(true);
    expect(hasAllowedRole(student, ['ANY_AUTHENTICATED'])).toBe(true);
    expect(hasAllowedRole(student, ['OFFICE_ROLES'])).toBe(false);
    expect(hasAllowedRole(student, ['ROLE_COLLEGE_ADMIN'])).toBe(false);
    expect(hasAllowedRole(student, ['ROLE_SYSTEM_ADMIN'])).toBe(false);
  });
});
