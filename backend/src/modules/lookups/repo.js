import { getPool } from '../../db/pool.js';

export async function findOfficeTypes(db = getPool()) {
  const [rows] = await db.query(
    `SELECT ot.type_code AS typeCode,
            ot.default_title_en AS defaultTitle,
            r.role_code AS defaultRoleCode,
            ot.is_department_scoped AS isDepartmentScoped
       FROM office_type ot
       JOIN role r ON r.role_id = ot.default_role_id
      ORDER BY ot.office_type_id`
  );
  return rows;
}

export async function findPilotRoles(db = getPool()) {
  const [rows] = await db.query(
    `SELECT role_code AS roleCode, default_title AS title, is_approving AS isApproving
       FROM role
      WHERE is_pilot = 1
      ORDER BY role_id`
  );
  return rows;
}

export async function findActiveColleges(collegeId = null, db = getPool()) {
  if (collegeId !== null) {
    const [rows] = await db.query(
      `SELECT college_id AS collegeId, code, name_en AS name, campus
         FROM college
        WHERE status = 'ACTIVE' AND college_id = ?`,
      [collegeId]
    );
    return rows;
  }
  const [rows] = await db.query(
    `SELECT college_id AS collegeId, code, name_en AS name, campus
       FROM college
      WHERE status = 'ACTIVE'
      ORDER BY name_en`
  );
  return rows;
}
