import { getPool } from '../db/pool.js';

/**
 * Resolves configurable display titles for roles (BR-004, FR-118).
 * Order: college-specific override (language -> 'en') -> global template (language -> 'en') -> role.default_title.
 */
export async function resolveRoleTitles({ collegeId = null, language = 'en', db = getPool() } = {}) {
  const [roles] = await db.query('SELECT role_id, role_code, default_title FROM role');
  const [titles] = await db.query(
    `SELECT role_id, college_id, language, title
       FROM role_title
      WHERE language IN (?, 'en')
        AND (college_id IS NULL OR college_id = ?)`,
    [language, collegeId]
  );

  const byRole = new Map();
  for (const r of roles) {
    byRole.set(r.role_code, r.default_title);
  }

  const roleCodeById = new Map(roles.map((r) => [Number(r.role_id), r.role_code]));
  const score = (row) => {
    const scopeScore = row.college_id !== null ? 2 : 0;
    const langScore = row.language === language ? 1 : 0;
    return scopeScore + langScore;
  };

  const bestScore = new Map();
  for (const t of titles) {
    const code = roleCodeById.get(Number(t.role_id));
    if (!code) continue;
    const s = score(t);
    if (!bestScore.has(code) || s > bestScore.get(code)) {
      bestScore.set(code, s);
      byRole.set(code, t.title);
    }
  }

  return byRole;
}

export function resolveOfficeTitle(officeRow, language = 'en') {
  if (!officeRow) return null;
  if (language === 'am' && officeRow.title_am) return officeRow.title_am;
  if (language === 'om' && officeRow.title_om) return officeRow.title_om;
  return officeRow.title_en;
}
