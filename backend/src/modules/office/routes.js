import { Router } from 'express';
import { ROLE_CODE } from '../../config/constants.js';
import { requireSession } from '../../middleware/session.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validateBody } from '../../middleware/validate.js';
import { approveTaskSchema, returnTaskSchema } from './schemas.js';
import {
  getOfficeDashboard,
  listOfficeTasks,
  getNextTask,
  getTaskReview,
  approveTask,
  returnTask,
  listMyDecisions,
  listRegistrarRecords,
  getRegistrarRecord,
  verifyPaymentAndApprove,
  returnPaymentEvidence,
  getStudentPhotoForTask,
  listMyAccessLog,
} from './controller.js';

export function buildOfficeRouter({ sessionMiddleware = requireSession } = {}) {
  const router = Router();
  const officeOnly = [sessionMiddleware, requireRole('OFFICE_ROLES')];
  const registrarOnly = [sessionMiddleware, requireRole(ROLE_CODE.REGISTRAR_OFFICER)];
  const paymentVerifiers = [
    sessionMiddleware,
    requireRole(ROLE_CODE.CAMPUS_POLICE_OFFICER, ROLE_CODE.REGISTRAR_OFFICER),
  ];
  const campusPoliceOnly = [sessionMiddleware, requireRole(ROLE_CODE.CAMPUS_POLICE_OFFICER)];

  router.get('/dashboard', ...officeOnly, getOfficeDashboard);
  router.get('/tasks', ...officeOnly, listOfficeTasks);
  router.get('/tasks/next', ...officeOnly, getNextTask);
  router.get('/tasks/:taskId', ...officeOnly, getTaskReview);
  router.post('/tasks/:taskId/approve', ...officeOnly, validateBody(approveTaskSchema), approveTask);
  router.post('/tasks/:taskId/return', ...officeOnly, validateBody(returnTaskSchema), returnTask);
  router.post(
    '/tasks/:taskId/payment-verification/approve',
    ...paymentVerifiers,
    validateBody(approveTaskSchema),
    verifyPaymentAndApprove
  );
  router.post(
    '/tasks/:taskId/payment-verification/return',
    ...paymentVerifiers,
    validateBody(returnTaskSchema),
    returnPaymentEvidence
  );
  router.get('/tasks/:taskId/student-photo', ...campusPoliceOnly, getStudentPhotoForTask);
  router.get('/decisions', ...officeOnly, listMyDecisions);
  router.get('/access-log', ...campusPoliceOnly, listMyAccessLog);
  router.get('/records', ...registrarOnly, listRegistrarRecords);
  router.get('/records/:requestId', ...registrarOnly, getRegistrarRecord);

  return router;
}
