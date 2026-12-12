import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validate.js';
import { runAllJobsOnce } from '../../jobs/scheduler.js';

const runJobsSchema = z.object({
  asOf: z.string().datetime().optional(),
});

/**
 * Dev-only job runner mounted ONLY when env.devLoginEnabled === true (never in production, T-AUTH-04).
 */
export function buildDevRouter() {
  const router = Router();
  router.post('/jobs/run', validateBody(runJobsSchema), async (req, res, next) => {
    try {
      const asOf = req.body?.asOf ? new Date(req.body.asOf) : new Date();
      const result = await runAllJobsOnce({ asOf });
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  });
  return router;
}
