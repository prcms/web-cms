import { REQUEST_STATUS, TASK_STATUS } from '../config/constants.js';

/**
 * Builds plain-language student "Next step" text from workflow_stage.student_hint_en
 * or the current request/task state (05_PROJECT_STRUCTURE.md §2).
 */
export function buildNextStepText(request, tasks = []) {
  if (!request) return null;

  if (request.status === REQUEST_STATUS.DRAFT) {
    return 'Complete all required fields and submit your request.';
  }
  if (request.status === REQUEST_STATUS.COMPLETED) {
    return 'All offices have approved your clearance. Download your Completion Record PDF.';
  }
  if (request.status === REQUEST_STATUS.CANCELLED) {
    return 'This request was cancelled.';
  }

  const returnedTask = tasks.find((t) => t.task_status === TASK_STATUS.RETURNED);
  if (request.status === REQUEST_STATUS.RETURNED && returnedTask) {
    return `Returned by ${returnedTask.office_title || 'an office'}. Review the reason, correct the flagged items, and resubmit.`;
  }

  const pendingTask = tasks.find((t) => t.task_status === TASK_STATUS.PENDING);
  if (pendingTask) {
    if (pendingTask.student_hint_en) return pendingTask.student_hint_en;
    return `${pendingTask.office_title || 'The assigned office'} is currently reviewing your request.`;
  }

  return null;
}
