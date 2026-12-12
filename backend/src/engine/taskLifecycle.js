import { TASK_STATUS } from '../config/constants.js';
import { computeTaskDeadlines } from './deadlines.js';
import { toMysqlDatetime } from '../utils/dates.js';

/**
 * Pure helper: finds the first WAITING task in sequence order.
 */
export function findNextWaitingTask(tasks) {
  return [...tasks]
    .sort((a, b) => Number(a.sequence_no) - Number(b.sequence_no))
    .find((t) => t.task_status === TASK_STATUS.WAITING) ?? null;
}

/**
 * Pure helper: checks whether every mandatory preceding task before `targetSeq` is APPROVED or SKIPPED (BR-028, BR-050).
 */
export function arePrecedingTasksApproved(tasks, targetSequenceNo) {
  return tasks
    .filter((t) => Number(t.sequence_no) < Number(targetSequenceNo))
    .every(
      (t) => t.task_status === TASK_STATUS.APPROVED || t.task_status === TASK_STATUS.SKIPPED
    );
}

/**
 * Activates a single WAITING task inside a DB transaction (sets PENDING + deadlines).
 */
export async function activateTask(conn, task, { activatedAt = new Date() } = {}) {
  const { reminderDueAt, overdueDueAt } = await computeTaskDeadlines({
    activatedAt,
    officeTypeId: task.office_type_id ?? null,
    db: conn,
  });

  await conn.query(
    `UPDATE clearance_task
        SET task_status = ?,
            activated_at = ?,
            reminder_due_at = ?,
            overdue_due_at = ?
      WHERE task_id = ?`,
    [
      TASK_STATUS.PENDING,
      toMysqlDatetime(activatedAt),
      toMysqlDatetime(reminderDueAt),
      toMysqlDatetime(overdueDueAt),
      task.task_id,
    ]
  );

  return {
    taskId: Number(task.task_id),
    officeId: task.office_id ? Number(task.office_id) : null,
    reminderDueAt,
    overdueDueAt,
  };
}

/**
 * Resumes a RETURNED task at the exact same office with round_no + 1 (BR-032).
 */
export async function resumeReturnedTask(conn, task, { resumedAt = new Date() } = {}) {
  const { reminderDueAt, overdueDueAt } = await computeTaskDeadlines({
    activatedAt: resumedAt,
    officeTypeId: task.office_type_id ?? null,
    db: conn,
  });

  const nextRound = Number(task.round_no) + 1;

  await conn.query(
    `UPDATE clearance_task
        SET task_status = ?,
            round_no = ?,
            activated_at = ?,
            reminder_due_at = ?,
            overdue_due_at = ?,
            overdue_at = NULL,
            decided_at = NULL
      WHERE task_id = ?`,
    [
      TASK_STATUS.PENDING,
      nextRound,
      toMysqlDatetime(resumedAt),
      toMysqlDatetime(reminderDueAt),
      toMysqlDatetime(overdueDueAt),
      task.task_id,
    ]
  );

  return { taskId: Number(task.task_id), roundNo: nextRound };
}
