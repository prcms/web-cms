import { Router } from 'express';
import { ROLE_CODE } from '../../config/constants.js';
import { getPool } from '../../db/pool.js';
import { requireSession } from '../../middleware/session.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validateBody } from '../../middleware/validate.js';
import { createUploadMiddleware } from '../../middleware/upload.js';
import { saveUploadedFile } from '../../services/fileStorage.js';
import { profileUpdateSchema } from './schemas.js';
import { getMyProfile, updateMyProfile } from './controller.js';

export function buildMeRouter({ sessionMiddleware = requireSession } = {}) {
  const router = Router();
  router.get('/profile', sessionMiddleware, requireRole('ANY_AUTHENTICATED'), getMyProfile);
  router.patch(
    '/profile',
    sessionMiddleware,
    requireRole('ANY_AUTHENTICATED'),
    validateBody(profileUpdateSchema),
    updateMyProfile
  );
  // Staff-only photo upload (DC-33: ROLE_STUDENT refused with 403 FORBIDDEN)
  router.post(
    '/photo',
    sessionMiddleware,
    requireRole('OFFICE_ROLES', ROLE_CODE.COLLEGE_ADMIN, ROLE_CODE.SYSTEM_ADMIN),
    createUploadMiddleware({ fieldName: 'file' }),
    async (req, res, next) => {
      try {
        const saved = await saveUploadedFile({
          purpose: 'USER_PHOTO',
          uploadedBy: req.auth.userId,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          buffer: req.file.buffer,
        });
        await getPool().query('UPDATE user_account SET photo_file_id = ? WHERE user_id = ?', [
          saved.fileId,
          req.auth.userId,
        ]);
        res.status(200).json({ photoUrl: saved.url });
      } catch (err) {
        next(err);
      }
    }
  );
  return router;
}
