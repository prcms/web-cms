// Canonical status -> pill tone & label key mapping (00_OVERVIEW.md Rule 9)
export const STATUS_TONE = Object.freeze({
  APPROVED: 'success',
  COMPLETED: 'success',
  VERIFIED: 'success',
  PENDING: 'warning',
  IN_REVIEW: 'warning',
  RESUBMITTED: 'warning',
  SUBMITTED: 'warning',
  AWAITING_EVIDENCE: 'warning',
  RETURNED: 'danger',
  OVERDUE: 'danger',
  DRAFT: 'neutral',
  WAITING: 'neutral',
  SKIPPED: 'neutral',
  NOT_STARTED: 'neutral',
  NOT_APPLICABLE: 'neutral',
  CANCELLED: 'neutral',
});

export function statusTone(status) {
  return STATUS_TONE[status] || 'neutral';
}
