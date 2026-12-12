import { Router } from 'express';
import { ROLE_CODE } from '../../config/constants.js';
import { requireSession } from '../../middleware/session.js';
import { requireRole } from '../../middleware/requireRole.js';
import { getFile } from './controller.js';

export function buildFilesRouter({ sessionMiddleware = requireSession } = {}) {
  const router = Router();
  router.get(
    '/:fileId',
    sessionMiddleware,
    requireRole(ROLE_CODE.STUDENT, 'OFFICE_ROLES'),
    getFile
  );
  return router;
}
