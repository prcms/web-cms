import { Router } from 'express';
import { ROLE_CODE } from '../../config/constants.js';
import { requireSession } from '../../middleware/session.js';
import { requireRole } from '../../middleware/requireRole.js';
import { listForms, suggestForm, getFormDefinition } from './controller.js';

export function buildFormsRouter({ sessionMiddleware = requireSession } = {}) {
  const router = Router();
  router.get('/', sessionMiddleware, requireRole(ROLE_CODE.STUDENT), listForms);
  router.get('/suggest', sessionMiddleware, requireRole(ROLE_CODE.STUDENT), suggestForm);
  router.get('/:typeCode', sessionMiddleware, requireRole(ROLE_CODE.STUDENT), getFormDefinition);
  return router;
}
