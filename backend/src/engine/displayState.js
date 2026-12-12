import { TASK_STATUS } from '../config/constants.js';

/**
 * Derives display-only task state (OVERDUE, RESUBMITTED) without storing them (00_OVERVIEW.md §3).
 */
export function deriveTaskDisplayState(task) {
  if (!task) return TASK_STATUS.WAITING;
  if (task.task_status === TASK_STATUS.PENDING) {
    if (task.overdue_at) return 'OVERDUE';
    if (Number(task.round_no) > 1) return 'RESUBMITTED';
  }
  return task.task_status;
}

/**
 * Maps stored task status to student-facing RouteDotState (DC-07, DC-18).
 */
export function toRouteDotState(taskStatus) {
  switch (taskStatus) {
    case TASK_STATUS.APPROVED:
      return 'APPROVED';
    case TASK_STATUS.PENDING:
      return 'PENDING';
    case TASK_STATUS.RETURNED:
      return 'RETURNED';
    case TASK_STATUS.SKIPPED:
      return 'NOT_APPLICABLE';
    case TASK_STATUS.WAITING:
    default:
      return 'NOT_STARTED';
  }
}
