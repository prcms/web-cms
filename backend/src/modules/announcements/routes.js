import { Router } from 'express';
import { ROLE_CODE } from '../../config/constants.js';
import { getPool } from '../../db/pool.js';
import { requireSession } from '../../middleware/session.js';
import { requireRole } from '../../middleware/requireRole.js';

export function buildAnnouncementsRouter({ sessionMiddleware = requireSession } = {}) {
  const router = Router();
  const authed = [sessionMiddleware, requireRole('ANY_AUTHENTICATED')];

  router.get('/', ...authed, async (req, res, next) => {
    try {
      const db = getPool();
      const isStudent = req.auth.roleCodes.includes(ROLE_CODE.STUDENT);
      const collegeId = req.auth.student?.college_id ?? req.auth.primaryAssignment?.college_id ?? null;
      const where = ["a.status = 'PUBLISHED'"];
      const params = [req.auth.userId];

      where.push(isStudent ? 'a.audience_students = 1' : 'a.audience_staff = 1');
      if (collegeId) {
        where.push('(a.scope = \'UNIVERSITY\' OR a.college_id = ?)');
        params.push(collegeId);
      } else {
        where.push("a.scope = 'UNIVERSITY'");
      }
      if (req.query.tab === 'DEADLINES') where.push("a.category = 'DEADLINE'");
      if (req.query.tab === 'UNIVERSITY') where.push("a.scope = 'UNIVERSITY'");
      if (req.query.tab === 'COLLEGE') where.push("a.scope = 'COLLEGE'");
      if (req.query.unreadOnly === 'true') where.push('ar.user_id IS NULL');

      const [rows] = await db.query(
        `SELECT a.announcement_id, a.scope, a.category, a.is_pinned, a.publish_at,
                atxt.title, atxt.body, IF(ar.user_id IS NULL, 0, 1) AS is_read
           FROM announcement a
           JOIN announcement_text atxt ON atxt.announcement_id = a.announcement_id AND atxt.language = 'en'
           LEFT JOIN announcement_read ar ON ar.announcement_id = a.announcement_id AND ar.user_id = ?
          WHERE ${where.join(' AND ')}
          ORDER BY a.is_pinned DESC, a.publish_at DESC`,
        params
      );

      res.status(200).json(
        rows.map((a) => ({
          announcementId: Number(a.announcement_id),
          scope: a.scope,
          category: a.category,
          isPinned: Boolean(a.is_pinned),
          title: a.title,
          body: a.body,
          publishedAt: a.publish_at ? new Date(a.publish_at).toISOString() : null,
          isRead: Boolean(a.is_read),
        }))
      );
    } catch (err) {
      next(err);
    }
  });

  router.post('/:announcementId/read', ...authed, async (req, res, next) => {
    try {
      await getPool().query(
        `INSERT INTO announcement_read (announcement_id, user_id)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE read_at = read_at`,
        [Number(req.params.announcementId), req.auth.userId]
      );
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
