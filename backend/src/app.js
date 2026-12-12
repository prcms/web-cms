import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { getEnv } from './config/env.js';
import { csrfProtection } from './middleware/csrf.js';
import { createSessionMiddleware } from './middleware/session.js';
import healthRouter from './modules/health/routes.js';
import { buildAuthRouter } from './modules/auth/routes.js';
import { buildMeRouter } from './modules/me/routes.js';
import { buildFormsRouter } from './modules/forms/routes.js';
import { buildLookupsRouter } from './modules/lookups/routes.js';
import { buildStudentRouter } from './modules/student/routes.js';
import { buildRequestsRouter } from './modules/requests/routes.js';
import { buildFilesRouter } from './modules/files/routes.js';
import { buildOfficeRouter } from './modules/office/routes.js';
import { buildPublicRouter } from './modules/public/routes.js';
import { buildNotificationsRouter } from './modules/notifications/routes.js';
import { buildAnnouncementsRouter } from './modules/announcements/routes.js';
import { buildManageAnnouncementsRouter } from './modules/manage-announcements/routes.js';
import { buildCollegeRouter } from './modules/college/routes.js';
import { buildAdminRouter } from './modules/admin/routes.js';
import { buildAiAdminRouter } from './modules/ai/adminRoutes.js';
import { buildAiStudentRouter } from './modules/ai/studentRoutes.js';
import { buildDevRouter } from './modules/dev/routes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

export function createApp(envOverrides = null, { sessionMiddleware = null } = {}) {
  const env = envOverrides ?? getEnv();
  const app = express();
  const sessionMw = sessionMiddleware ?? createSessionMiddleware({ env });

  app.use(helmet());
  app.use(
    cors({
      origin: env.APP_BASE_URL,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(csrfProtection);

  app.use('/api/v1/health', healthRouter);
  app.use(
    '/api/v1/auth',
    buildAuthRouter({ devLoginEnabled: env.devLoginEnabled, sessionMiddleware: sessionMw })
  );
  app.use('/api/v1/me', buildMeRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/forms', buildFormsRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/lookups', buildLookupsRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/student', buildStudentRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/requests', buildRequestsRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/files', buildFilesRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/office', buildOfficeRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/public', buildPublicRouter());
  app.use('/api/v1/notifications', buildNotificationsRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/announcements', buildAnnouncementsRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/manage/announcements', buildManageAnnouncementsRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/college', buildCollegeRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/admin', buildAdminRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/admin', buildAiAdminRouter({ sessionMiddleware: sessionMw }));
  app.use('/api/v1/ai', buildAiStudentRouter({ sessionMiddleware: sessionMw }));
  if (env.devLoginEnabled) {
    app.use('/api/v1/dev', buildDevRouter());
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
