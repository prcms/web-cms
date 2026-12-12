import { Router } from 'express';
import { ROLE_CODE } from '../../config/constants.js';
import { requireSession } from '../../middleware/session.js';
import { requireRole } from '../../middleware/requireRole.js';
import { getStudentDashboard } from './controller.js';

export function buildStudentRouter({ sessionMiddleware = requireSession } = {}) {
  const router = Router();
  router.get('/dashboard', sessionMiddleware, requireRole(ROLE_CODE.STUDENT), getStudentDashboard);
  return router;
}
