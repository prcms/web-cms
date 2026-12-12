import { getPool } from '../db/pool.js';
import { Errors, ERROR_CODES } from '../utils/errors.js';

/**
 * Pure transition validator backed by `workflow_transition` rows (BR-006, BR-032).
 */
export function assertAllowedTransition(transitions, { entityType, fromStatus, action, actorKind }) {
  const match = transitions.find(
    (t) =>
      t.entity_type === entityType &&
      t.from_status === fromStatus &&
      t.action === action &&
      (!actorKind || t.actor_kind === actorKind)
  );
  if (!match) {
    const conflictCode =
      entityType === 'TASK'
        ? ERROR_CODES.TASK_NOT_PENDING
        : action === 'CANCEL'
          ? ERROR_CODES.CANCEL_NOT_ALLOWED
          : ERROR_CODES.REQUEST_NOT_EDITABLE;
    throw Errors.conflict(
      conflictCode,
      `Action ${action} is not allowed on ${entityType} in status ${fromStatus}.`
    );
  }
  return match.to_status;
}

export async function loadTransitions(db = getPool()) {
  const [rows] = await db.query(
    'SELECT entity_type, from_status, action, to_status, actor_kind FROM workflow_transition'
  );
  return rows;
}
