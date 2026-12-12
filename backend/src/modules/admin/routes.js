import { Router } from 'express';
import multer from 'multer';
import { ROLE_CODE } from '../../config/constants.js';
import { requireSession } from '../../middleware/session.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validateBody } from '../../middleware/validate.js';
import {
  createValidatedImportBatch,
  commitImportBatch,
} from '../../services/importService.js';
import {
  createCollegeSchema,
  createCollegeAdminSchema,
  createDepartmentSchema,
  createProgramSchema,
  setDisplayTitleSchema,
  updatePlatformSettingsSchema,
} from './schemas.js';
import {
  getAdminDashboard,
  listColleges,
  createCollege,
  getCollegeDetail,
  createCollegeAdministrator,
  createDepartment,
  createProgram,
  listStaffUsers,
  deactivateUser,
  getRolePermissionMatrix,
  listDisplayTitles,
  setDisplayTitle,
  listWorkflows,
  getWorkflowDetail,
  checkWorkflowDraft,
  listCrossCollegeScopes,
  getPlatformSettings,
  updatePlatformSettings,
  listGlobalAudit,
  listImports,
} from './service.js';

export function buildAdminRouter({ sessionMiddleware = requireSession } = {}) {
  const router = Router();
  const guard = [sessionMiddleware, requireRole(ROLE_CODE.SYSTEM_ADMIN)];
  const uploadCsv = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
  }).single('file');

  const wrap = (fn) => async (req, res, next) => {
    try {
      const out = await fn(req);
      res.status(out?.__status || 200).json(out?.__data ?? out);
    } catch (err) {
      next(err);
    }
  };

  router.get('/dashboard', ...guard, wrap(() => getAdminDashboard()));

  router.get('/colleges', ...guard, wrap((req) => listColleges(req.query)));
  router.post(
    '/colleges',
    ...guard,
    validateBody(createCollegeSchema),
    wrap(async (req) => ({ __status: 201, __data: await createCollege(req.auth, req.body) }))
  );
  router.get('/colleges/:collegeId', ...guard, wrap((req) => getCollegeDetail(Number(req.params.collegeId))));
  router.post(
    '/colleges/:collegeId/administrator',
    ...guard,
    validateBody(createCollegeAdminSchema),
    wrap(async (req) => ({
      __status: 201,
      __data: await createCollegeAdministrator(req.auth, Number(req.params.collegeId), req.body),
    }))
  );
  router.post(
    '/colleges/:collegeId/departments',
    ...guard,
    validateBody(createDepartmentSchema),
    wrap(async (req) => ({
      __status: 201,
      __data: await createDepartment(req.auth, Number(req.params.collegeId), req.body),
    }))
  );
  router.post(
    '/colleges/:collegeId/programs',
    ...guard,
    validateBody(createProgramSchema),
    wrap(async (req) => ({
      __status: 201,
      __data: await createProgram(req.auth, Number(req.params.collegeId), req.body),
    }))
  );

  router.get('/users', ...guard, wrap((req) => listStaffUsers(req.query)));
  router.post(
    '/users/:userId/deactivate',
    ...guard,
    wrap((req) => deactivateUser(req.auth, Number(req.params.userId)))
  );

  router.get('/roles', ...guard, wrap(() => getRolePermissionMatrix()));
  router.get('/display-titles', ...guard, wrap(() => listDisplayTitles()));
  router.put(
    '/display-titles/:roleId',
    ...guard,
    validateBody(setDisplayTitleSchema),
    wrap((req) => setDisplayTitle(req.auth, Number(req.params.roleId), req.body))
  );

  router.get('/workflows', ...guard, wrap(() => listWorkflows()));
  router.get('/workflows/:typeCode', ...guard, wrap((req) => getWorkflowDetail(req.params.typeCode)));
  router.post(
    '/workflows/versions/:workflowId/check',
    ...guard,
    wrap((req) => checkWorkflowDraft(Number(req.params.workflowId)))
  );

  router.get('/cross-college-scopes', ...guard, wrap(() => listCrossCollegeScopes()));

  router.get('/settings', ...guard, wrap(() => getPlatformSettings()));
  router.patch(
    '/settings',
    ...guard,
    validateBody(updatePlatformSettingsSchema),
    wrap((req) => updatePlatformSettings(req.auth, req.body))
  );

  router.get('/imports', ...guard, wrap(() => listImports()));
  router.post('/imports', ...guard, uploadCsv, async (req, res, next) => {
    try {
      const dataset = String(req.body?.dataset || 'STUDENTS').toUpperCase();
      if (!req.file) {
        return res.status(422).json({
          error: { code: 'VALIDATION_FAILED', message: 'CSV file is required.', details: [] },
        });
      }
      const out = await createValidatedImportBatch({
        dataset,
        fileName: req.file.originalname,
        csvText: req.file.buffer.toString('utf8'),
        userId: req.auth.userId,
      });
      return res.status(201).json(out);
    } catch (err) {
      return next(err);
    }
  });
  router.post(
    '/imports/:batchId/commit',
    ...guard,
    wrap((req) =>
      commitImportBatch(Number(req.params.batchId), {
        actorId: req.auth.userId,
        actorRoleCode: req.auth.primaryRoleCode,
      })
    )
  );

  router.get('/audit', ...guard, wrap((req) => listGlobalAudit(req.query)));

  return router;
}
