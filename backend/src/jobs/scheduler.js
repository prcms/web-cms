import { logger } from '../config/logger.js';
import { runReminderAndOverdueJob } from './reminderJob.js';
import { runEmailRetryJob } from './emailRetryJob.js';
import { runAnnouncementPublishJob } from './announcementJob.js';
import { runAiIndexingSweep } from './aiIndexingJob.js';
import { runChatRetentionJob } from './chatRetentionJob.js';

export async function runAllJobsOnce({ asOf = new Date() } = {}) {
  const reminders = await runReminderAndOverdueJob({ asOf });
  const emails = await runEmailRetryJob({ asOf });
  const announcements = await runAnnouncementPublishJob({ asOf });
  const aiIndexing = await runAiIndexingSweep();
  const chatRetention = await runChatRetentionJob({ asOf });
  return {
    asOf: asOf.toISOString(),
    reminders,
    emails,
    announcements,
    aiIndexingCount: aiIndexing.length,
    chatRetention,
  };
}

export function startScheduler({ env }) {
  if (!env.schedulerEnabled || env.NODE_ENV === 'test') return null;
  const intervalMs = Math.max(5, Number(env.SCHEDULER_INTERVAL_SECONDS || 60)) * 1000;
  const timer = setInterval(async () => {
    try {
      await runAllJobsOnce();
    } catch (err) {
      logger.warn('Scheduled job sweep failed', { message: err.message });
    }
  }, intervalMs);
  timer.unref?.();
  return timer;
}
