import { getPool } from '../db/pool.js';
import { notifyCollegeAdmins, notifyOfficeOfficers } from '../services/notificationService.js';
import { toMysqlDatetime } from '../utils/dates.js';

/**
 * Checks PENDING tasks against reminder_due_at and overdue_due_at (FR-034, FR-036, T-SCHED-01).
 * Accepts optional `asOf` Date for deterministic testing and demo runs.
 */
export async function runReminderAndOverdueJob({ asOf = new Date(), db = getPool() } = {}) {
  const cutoff = toMysqlDatetime(asOf);
  let remindersSent = 0;
  let markedOverdue = 0;

  // 1. Send first reminders for tasks past reminder_due_at
  const [dueReminders] = await db.query(
    `SELECT ct.task_id, ct.request_id, ct.office_id, cr.reference_no
       FROM clearance_task ct
       JOIN clearance_request cr ON cr.request_id = ct.request_id
      WHERE ct.task_status = 'PENDING'
        AND ct.reminder_due_at IS NOT NULL
        AND ct.reminder_due_at <= ?
        AND ct.reminder_sent_at IS NULL`,
    [cutoff]
  );

  for (const t of dueReminders) {
    await db.query(
      `INSERT INTO task_escalation (task_id, kind, sent_by, note)
       VALUES (?, 'REMINDER', NULL, 'Automated SLA reminder sent.')`,
      [t.task_id]
    );
    await db.query(
      'UPDATE clearance_task SET reminder_sent_at = ?, reminder_count = reminder_count + 1 WHERE task_id = ?',
      [cutoff, t.task_id]
    );
    await notifyOfficeOfficers(
      {
        officeId: t.office_id,
        requestId: t.request_id,
        taskId: t.task_id,
        type: 'REMINDER',
        title: `Reminder: ${t.reference_no} pending review`,
        body: 'This clearance task has reached its reminder threshold.',
        linkPath: `/office/tasks/${t.task_id}`,
      },
      { db }
    );
    remindersSent += 1;
  }

  // 2. Mark tasks overdue past overdue_due_at and escalate to College Admin
  const [dueOverdue] = await db.query(
    `SELECT ct.task_id, ct.request_id, ct.office_id, cr.college_id, cr.reference_no
       FROM clearance_task ct
       JOIN clearance_request cr ON cr.request_id = ct.request_id
      WHERE ct.task_status = 'PENDING'
        AND ct.overdue_due_at IS NOT NULL
        AND ct.overdue_due_at <= ?
        AND ct.overdue_at IS NULL`,
    [cutoff]
  );

  for (const t of dueOverdue) {
    await db.query('UPDATE clearance_task SET overdue_at = ? WHERE task_id = ?', [
      cutoff,
      t.task_id,
    ]);
    await db.query(
      `INSERT INTO task_escalation (task_id, kind, sent_by, note)
       VALUES (?, 'MARKED_OVERDUE', NULL, 'Automated overdue escalation.')`,
      [t.task_id]
    );
    await notifyCollegeAdmins(
      {
        collegeId: t.college_id,
        requestId: t.request_id,
        type: 'OVERDUE_ESCALATION',
        title: `Overdue clearance task: ${t.reference_no}`,
        body: 'A task in your college has passed its overdue threshold and needs attention.',
        linkPath: `/college/requests/${t.request_id}`,
      },
      { db }
    );
    markedOverdue += 1;
  }

  return { remindersSent, markedOverdue };
}
