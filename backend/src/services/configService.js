import { getPool } from '../db/pool.js';

// Safe fallbacks documented in docs/05_PROJECT_STRUCTURE.md section 7.
const SAFE_FALLBACKS = Object.freeze({
  'session.inactivity_minutes': 30,
  'upload.allowed_mime': ['image/jpeg', 'image/png', 'application/pdf'],
  'upload.max_mb': 5,
  'notify.email_target_minutes': 5,
  'notify.email_retry_limit': 3,
  'calendar.show_ethiopian_label': false,
  'general.default_language': 'en',
  'pdf.language': 'en',
  'pdf.template_version': 'v1',
  'reminder.after_days': 2,
  'reminder.overdue_after_days': 3,
  'lost_id.fee_amount': 200,
  'chatbot.enabled': true,
  'chatbot.per_student_per_minute': 3,
  'chatbot.per_student_per_day': 30,
  'chatbot.global_per_minute': 10,
  'chatbot.global_per_day': 400,
  'chatbot.max_message_chars': 1000,
  'chatbot.retention_days': 180,
  'knowledge.max_file_mb': 20,
  'knowledge.index_retry_limit': 3,
});

function unwrapValue(raw) {
  if (raw === null || raw === undefined) return undefined;
  const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === 'object' && 'value' in parsed) {
    return parsed.value;
  }
  return parsed;
}

/**
 * Resolves a system_configuration key:
 * OFFICE_TYPE or COLLEGE scope row first, then PLATFORM row, then safe fallback.
 */
export async function getConfig(configKey, { collegeId = null, officeTypeId = null, db = getPool() } = {}) {
  const [rows] = await db.query(
    `SELECT scope_type, value_json
       FROM system_configuration
      WHERE config_key = ?
        AND (
          scope_type = 'PLATFORM'
          OR (scope_type = 'COLLEGE' AND college_id = ?)
          OR (scope_type = 'OFFICE_TYPE' AND office_type_id = ?)
        )`,
    [configKey, collegeId, officeTypeId]
  );

  const byScope = new Map(rows.map((r) => [r.scope_type, unwrapValue(r.value_json)]));
  if (officeTypeId !== null && byScope.has('OFFICE_TYPE')) return byScope.get('OFFICE_TYPE');
  if (collegeId !== null && byScope.has('COLLEGE')) return byScope.get('COLLEGE');
  if (byScope.has('PLATFORM')) return byScope.get('PLATFORM');
  return SAFE_FALLBACKS[configKey];
}

export const configService = { get: getConfig };
