import { OFFICE_ROLES } from '../config/constants.js';
import { Errors, ERROR_CODES } from '../utils/errors.js';

function expandAllowedRoles(entries) {
  const expanded = new Set();
  for (const entry of entries) {
    if (entry === 'ANY_AUTHENTICATED') {
      expanded.add('ANY_AUTHENTICATED');
    } else if (entry === 'OFFICE_ROLES') {
      for (const r of OFFICE_ROLES) expanded.add(r);
    } else {
      expanded.add(entry);
    }
  }
  return expanded;
}

/**
 * Enforces OpenAPI `x-roles` on a route (BR-002, BR-007, FR-017).
 * Supervisors (ROLE_COLLEGE_ADMIN, ROLE_SYSTEM_ADMIN) and ROLE_STUDENT
 * are never in OFFICE_ROLES and are refused with 403 FORBIDDEN on office actions.
 */
export function requireRole(...allowedRoles) {
  const allowed = expandAllowedRoles(allowedRoles);
  return (req, _res, next) => {
    if (!req.auth) {
      return next(Errors.unauthenticated(ERROR_CODES.UNAUTHENTICATED, 'Sign in required.'));
    }
    if (allowed.has('ANY_AUTHENTICATED')) {
      return next();
    }
    const hasMatch = req.auth.roleCodes.some((code) => allowed.has(code));
    if (!hasMatch) {
      return next(
        Errors.forbidden(ERROR_CODES.FORBIDDEN, 'You do not have permission for this action.')
      );
    }
    return next();
  };
}
