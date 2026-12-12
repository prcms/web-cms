import { Router } from 'express';
import { ROLE_CODE } from '../../config/constants.js';
import { getPool } from '../../db/pool.js';
import { withTransaction } from '../../db/tx.js';
import { requireSession } from '../../middleware/session.js';
import { requireRole } from '../../middleware/requireRole.js';
import { validateBody } from '../../middleware/validate.js';
import { writeAudit } from '../../services/auditService.js';
import { toMysqlDatetime } from '../../utils/dates.js';
import { Errors } from '../../utils/errors.js';
import { createAnnouncementSchema, updateAnnouncementSchema } from './schemas.js';

function resolveScope(auth) {
  if (auth.roleCodes.includes(ROLE_CODE.SYSTEM_ADMIN)) {
    return { scope: 'UNIVERSITY', collegeId: null };
  }
  const collegeId = auth.primaryAssignment?.college_id;
  if (!collegeId) throw Errors.forbidden('FORBIDDEN', 'College scope required.');
  return { scope: 'COLLEGE', collegeId: Number(collegeId) };
}

export function buildManageAnnouncementsRouter({ sessionMiddleware = requireSession } = {}) {
  const router = Router();
  const managers = [
    sessionMiddleware,
    requireRole(ROLE_CODE.COLLEGE_ADMIN, ROLE_CODE.SYSTEM_ADMIN),
  ];

  router.get('/', ...managers, async (req, res, next) => {
    try {
      const { scope, collegeId } = resolveScope(req.auth);
      const where = ['a.scope = ?'];
      const params = [scope];
      if (scope === 'COLLEGE') {
        where.push('a.college_id = ?');
        params.push(collegeId);
      }

      const [rows] = await getPool().query(
        `SELECT a.announcement_id, a.scope, a.college_id, a.category, a.audience_students,
                a.audience_staff, a.status, a.publish_at, a.is_pinned, a.created_at,
                atxt.title, atxt.body
           FROM announcement a
           JOIN announcement_text atxt ON atxt.announcement_id = a.announcement_id AND atxt.language = 'en'
          WHERE ${where.join(' AND ')}
          ORDER BY a.created_at DESC`,
        params
      );

      res.status(200).json(
        rows.map((r) => ({
          announcementId: Number(r.announcement_id),
          scope: r.scope,
          collegeId: r.college_id ? Number(r.college_id) : null,
          category: r.category,
          audienceStudents: Boolean(r.audience_students),
          audienceStaff: Boolean(r.audience_staff),
          status: r.status,
          isPinned: Boolean(r.is_pinned),
          title: r.title,
          body: r.body,
          publishedAt: r.publish_at ? new Date(r.publish_at).toISOString() : null,
          createdAt: new Date(r.created_at).toISOString(),
        }))
      );
    } catch (err) {
      next(err);
    }
  });

  router.post('/', ...managers, validateBody(createAnnouncementSchema), async (req, res, next) => {
    try {
      const { scope, collegeId } = resolveScope(req.auth);
      const { category, audienceStudents, audienceStaff, isPinned, title, body, publishNow } =
        req.body;
      const now = toMysqlDatetime(new Date());

      const announcementId = await withTransaction(async (conn) => {
        const [ins] = await conn.query(
          `INSERT INTO announcement
             (scope, college_id, category, audience_students, audience_staff, status, publish_at, is_pinned, published_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            scope,
            collegeId,
            category,
            audienceStudents ? 1 : 0,
            audienceStaff ? 1 : 0,
            publishNow ? 'PUBLISHED' : 'DRAFT',
            publishNow ? now : null,
            isPinned ? 1 : 0,
            req.auth.userId,
          ]
        );
        const id = Number(ins.insertId);
        await conn.query(
          "INSERT INTO announcement_text (announcement_id, language, title, body) VALUES (?, 'en', ?, ?)",
          [id, title, body]
        );
        await writeAudit(
          {
            actorId: req.auth.userId,
            actorRoleCode: req.auth.primaryRoleCode,
            collegeId,
            action: publishNow ? 'ANNOUNCEMENT_PUBLISHED' : 'ANNOUNCEMENT_CREATED',
            entityType: 'ANNOUNCEMENT',
            entityId: id,
            detail: { scope, title },
          },
          { db: conn }
        );
        return id;
      });

      res.status(201).json({
        announcementId,
        scope,
        collegeId,
        category,
        status: publishNow ? 'PUBLISHED' : 'DRAFT',
        title,
        body,
      });
    } catch (err) {
      next(err);
    }
  });

  router.patch(
    '/:announcementId',
    ...managers,
    validateBody(updateAnnouncementSchema),
    async (req, res, next) => {
      try {
        const { scope, collegeId } = resolveScope(req.auth);
        const id = Number(req.params.announcementId);
        await withTransaction(async (conn) => {
          const [[row]] = await conn.query(
            'SELECT * FROM announcement WHERE announcement_id = ? LIMIT 1',
            [id]
          );
          if (!row || row.scope !== scope || (scope === 'COLLEGE' && Number(row.college_id) !== collegeId)) {
            throw Errors.notFound();
          }

          const nextCat = req.body.category ?? row.category;
          const nextStud =
            req.body.audienceStudents !== undefined
              ? req.body.audienceStudents
                ? 1
                : 0
              : row.audience_students;
          const nextStaff =
            req.body.audienceStaff !== undefined
              ? req.body.audienceStaff
                ? 1
                : 0
              : row.audience_staff;
          const nextPinned =
            req.body.isPinned !== undefined ? (req.body.isPinned ? 1 : 0) : row.is_pinned;

          await conn.query(
            `UPDATE announcement
                SET category = ?, audience_students = ?, audience_staff = ?, is_pinned = ?
              WHERE announcement_id = ?`,
            [nextCat, nextStud, nextStaff, nextPinned, id]
          );
          if (req.body.title !== undefined || req.body.body !== undefined) {
            const [[txt]] = await conn.query(
              "SELECT title, body FROM announcement_text WHERE announcement_id = ? AND language = 'en'",
              [id]
            );
            await conn.query(
              "UPDATE announcement_text SET title = ?, body = ? WHERE announcement_id = ? AND language = 'en'",
              [req.body.title ?? txt.title, req.body.body ?? txt.body, id]
            );
          }
        });
        res.status(200).json({ announcementId: id, updated: true });
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete('/:announcementId', ...managers, async (req, res, next) => {
    try {
      const { scope, collegeId } = resolveScope(req.auth);
      const id = Number(req.params.announcementId);
      await withTransaction(async (conn) => {
        const [[row]] = await conn.query(
          'SELECT * FROM announcement WHERE announcement_id = ? LIMIT 1',
          [id]
        );
        if (!row || row.scope !== scope || (scope === 'COLLEGE' && Number(row.college_id) !== collegeId)) {
          throw Errors.notFound();
        }
        if (row.status !== 'DRAFT') {
          throw Errors.conflict('REQUEST_NOT_EDITABLE', 'Only draft announcements can be deleted.');
        }
        await conn.query('DELETE FROM announcement_text WHERE announcement_id = ?', [id]);
        await conn.query('DELETE FROM announcement WHERE announcement_id = ?', [id]);
      });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  router.post('/:announcementId/publish', ...managers, async (req, res, next) => {
    try {
      const { scope, collegeId } = resolveScope(req.auth);
      const id = Number(req.params.announcementId);
      await withTransaction(async (conn) => {
        const [[row]] = await conn.query(
          'SELECT * FROM announcement WHERE announcement_id = ? LIMIT 1',
          [id]
        );
        if (!row || row.scope !== scope || (scope === 'COLLEGE' && Number(row.college_id) !== collegeId)) {
          throw Errors.notFound();
        }
        await conn.query(
          "UPDATE announcement SET status = 'PUBLISHED', publish_at = COALESCE(publish_at, ?) WHERE announcement_id = ?",
          [toMysqlDatetime(new Date()), id]
        );
        await writeAudit(
          {
            actorId: req.auth.userId,
            actorRoleCode: req.auth.primaryRoleCode,
            collegeId,
            action: 'ANNOUNCEMENT_PUBLISHED',
            entityType: 'ANNOUNCEMENT',
            entityId: id,
          },
          { db: conn }
        );
      });
      res.status(200).json({ announcementId: id, status: 'PUBLISHED' });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:announcementId/unpublish', ...managers, async (req, res, next) => {
    try {
      const { scope, collegeId } = resolveScope(req.auth);
      const id = Number(req.params.announcementId);
      await withTransaction(async (conn) => {
        const [[row]] = await conn.query(
          'SELECT * FROM announcement WHERE announcement_id = ? LIMIT 1',
          [id]
        );
        if (!row || row.scope !== scope || (scope === 'COLLEGE' && Number(row.college_id) !== collegeId)) {
          throw Errors.notFound();
        }
        await conn.query(
          "UPDATE announcement SET status = 'UNPUBLISHED' WHERE announcement_id = ?",
          [id]
        );
        await writeAudit(
          {
            actorId: req.auth.userId,
            actorRoleCode: req.auth.primaryRoleCode,
            collegeId,
            action: 'ANNOUNCEMENT_UNPUBLISHED',
            entityType: 'ANNOUNCEMENT',
            entityId: id,
          },
          { db: conn }
        );
      });
      res.status(200).json({ announcementId: id, status: 'UNPUBLISHED' });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
