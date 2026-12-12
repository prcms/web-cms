import { Errors, ERROR_CODES } from '../utils/errors.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const REQUIRED_HEADER = 'aau-clearance';

/**
 * CSRF guard per 04_openapi.yaml Conventions:
 * Every POST, PUT, PATCH, and DELETE must send `X-Requested-With: aau-clearance`.
 */
export function csrfProtection(req, _res, next) {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    return next();
  }
  const value = req.get('X-Requested-With');
  if (value !== REQUIRED_HEADER) {
    return next(
      Errors.forbidden(
        ERROR_CODES.CSRF_REJECTED,
        'Missing or invalid X-Requested-With header.'
      )
    );
  }
  return next();
}
