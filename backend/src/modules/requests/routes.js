import { Router } from 'express';
import { ROLE_CODE } from '../../config/constants.js';
import { requireSession } from '../../middleware/session.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validateBody } from '../../middleware/validate.js';
import { createUploadMiddleware } from '../../middleware/upload.js';
import {
  createRequestSchema,
  saveDraftSchema,
  submitRequestSchema,
  cancelRequestSchema,
  resubmitRequestSchema,
} from './schemas.js';
import {
  listMyRequests,
  createRequest,
  getMyRequest,
  discardDraft,
  saveDraft,
  uploadRequestDocument,
  removeRequestDocument,
  submitRequest,
  cancelRequest,
  resubmitRequest,
  getMyRequestHistory,
  getCompletion,
  downloadCompletionPdf,
  getMyPayments,
  submitPaymentEvidence,
  getGateView,
} from './controller.js';

export function buildRequestsRouter({ sessionMiddleware = requireSession } = {}) {
  const router = Router();
  const studentOnly = [sessionMiddleware, requireRole(ROLE_CODE.STUDENT)];
  const uploadDoc = createUploadMiddleware({ fieldName: 'file' });

  router.get('/', ...studentOnly, listMyRequests);
  router.post('/', ...studentOnly, validateBody(createRequestSchema), createRequest);
  router.get('/:requestId', ...studentOnly, getMyRequest);
  router.delete('/:requestId', ...studentOnly, discardDraft);
  router.put('/:requestId/draft', ...studentOnly, validateBody(saveDraftSchema), saveDraft);
  router.post('/:requestId/documents', ...studentOnly, uploadDoc, uploadRequestDocument);
  router.delete('/:requestId/documents/:fileId', ...studentOnly, removeRequestDocument);
  router.post('/:requestId/submit', ...studentOnly, validateBody(submitRequestSchema), submitRequest);
  router.post('/:requestId/cancel', ...studentOnly, validateBody(cancelRequestSchema), cancelRequest);
  router.post(
    '/:requestId/resubmit',
    ...studentOnly,
    validateBody(resubmitRequestSchema),
    resubmitRequest
  );
  router.get('/:requestId/history', ...studentOnly, getMyRequestHistory);
  router.get('/:requestId/payments', ...studentOnly, getMyPayments);
  router.put(
    '/:requestId/payments/:paymentCode/evidence',
    ...studentOnly,
    uploadDoc,
    submitPaymentEvidence
  );
  router.get('/:requestId/gate', ...studentOnly, getGateView);

  const completionRoles = [
    sessionMiddleware,
    requireRole(ROLE_CODE.STUDENT, ROLE_CODE.COLLEGE_ADMIN, ROLE_CODE.REGISTRAR_OFFICER),
  ];
  router.get('/:requestId/completion', ...completionRoles, getCompletion);
  router.get('/:requestId/completion/pdf', ...completionRoles, downloadCompletionPdf);

  return router;
}
