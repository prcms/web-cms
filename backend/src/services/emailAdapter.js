import nodemailer from 'nodemailer';
import { getEnv } from '../config/env.js';
import { logger } from '../config/logger.js';

/**
 * Email delivery adapter behind one function (05_PROJECT_STRUCTURE.md §2).
 * Supports EMAIL_MODE=console (dev) and EMAIL_MODE=smtp. Never logs sensitive content.
 */
export async function sendEmail({ to, subject, text }, { env = getEnv() } = {}) {
  if (env.EMAIL_MODE === 'console') {
    logger.info('Email queued (console mode)', { subjectLength: subject.length });
    return { delivered: true, mode: 'console' };
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
  });

  await transporter.sendMail({
    from: env.EMAIL_FROM,
    to,
    subject,
    text,
  });

  return { delivered: true, mode: 'smtp' };
}
