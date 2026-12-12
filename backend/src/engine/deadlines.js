import { configService } from '../services/configService.js';
import { addDays, toIsoDate } from '../utils/dates.js';

/**
 * Computes reminder_due_at and overdue_due_at from system_configuration per office type (DC-04).
 */
export async function computeTaskDeadlines({ activatedAt = new Date(), officeTypeId = null, db = undefined } = {}) {
  const opts = db ? { officeTypeId, db } : { officeTypeId };
  const afterDays = Number(await configService.get('reminder.after_days', opts)) || 2;
  const overdueDays = Number(await configService.get('reminder.overdue_after_days', opts)) || 3;

  return {
    reminderDueAt: addDays(activatedAt, afterDays),
    overdueDueAt: addDays(activatedAt, overdueDays),
  };
}

/**
 * Computes return_limit_date from form_type.return_limit_days + base date field (UG/EV/GR: 14 days; LI: null).
 */
export function computeReturnLimitDate(formType, fieldData = {}) {
  if (!formType?.return_limit_days || !formType?.return_limit_field) {
    return null;
  }
  const baseValue = fieldData[formType.return_limit_field];
  if (!baseValue) return null;
  const baseDate = new Date(baseValue);
  if (Number.isNaN(baseDate.getTime())) return null;
  return toIsoDate(addDays(baseDate, Number(formType.return_limit_days)));
}
