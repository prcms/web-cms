import { Router } from 'express';
import { getPool } from '../../db/pool.js';
import { requireSession } from '../../middleware/session.js';
import { requireRole } from '../../middleware/requireRole.js';
import { parsePagination, paginatedResult } from '../../utils/pagination.js';
import { toMysqlDatetime } from '../../utils/dates.js';

export function buildNotificationsRouter({ sessionMiddleware = requireSession } = {}) {
  const router = Router();
  const authed = [sessionMiddleware, requireRole('ANY_AUTHENTICATED')];

  router.get('/', ...authed, async (req, res, next) => {
    try {
      const db = getPool();
      const { page, pageSize, offset } = parsePagination(req.query);
      const unreadOnly = req.query.unreadOnly === 'true';
      const where = ["user_id = ? AND channel = 'IN_APP'"];
      if (unreadOnly) where.push('read_at IS NULL');
      const whereSql = where.join(' AND ');

      const [[{ total }]] = await db.query(
        `SELECT COUNT(*) AS total FROM notification WHERE ${whereSql}`,
        [req.auth.userId]
      );
      const [rows] = await db.query(
        `SELECT notification_id, type, title, body, link_path, read_at, created_at
           FROM notification
          WHERE ${whereSql}
          ORDER BY created_at DESC
          LIMIT ? OFFSET ?`,
        [req.auth.userId, pageSize, offset]
      );

      res.status(200).json(
        paginatedResult({
          page,
          pageSize,
          total,
          items: rows.map((r) => ({
            notificationId: Number(r.notification_id),
            type: r.type,
            title: r.title,
            body: r.body ?? null,
            linkPath: r.link_path ?? null,
            readAt: r.read_at ? new Date(r.read_at).toISOString() : null,
            createdAt: new Date(r.created_at).toISOString(),
          })),
        })
      );
    } catch (err) {
      next(err);
    }
  });

  router.post('/read-all', ...authed, async (req, res, next) => {
    try {
      await getPool().query(
        "UPDATE notification SET read_at = ? WHERE user_id = ? AND channel = 'IN_APP' AND read_at IS NULL",
        [toMysqlDatetime(new Date()), req.auth.userId]
      );
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  router.post('/:notificationId/read', ...authed, async (req, res, next) => {
    try {
      await getPool().query(
        'UPDATE notification SET read_at = ? WHERE notification_id = ? AND user_id = ?',
        [toMysqlDatetime(new Date()), Number(req.params.notificationId), req.auth.userId]
      );
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
