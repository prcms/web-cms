import { getPool } from '../../db/pool.js';

export async function findActiveFormTypes(db = getPool()) {
  const [rows] = await db.query(
    "SELECT * FROM form_type WHERE status = 'ACTIVE' ORDER BY form_type_id"
  );
  return rows;
}

export async function findFormTypeByCode(typeCode, db = getPool()) {
  const [rows] = await db.query(
    "SELECT * FROM form_type WHERE type_code = ? AND status = 'ACTIVE' LIMIT 1",
    [typeCode]
  );
  return rows[0] ?? null;
}

export async function findActiveWorkflowStages(formTypeId, db = getPool()) {
  const [[wf]] = await db.query(
    `SELECT workflow_id FROM workflow_definition
      WHERE form_type_id = ? AND status = 'ACTIVE'
      ORDER BY version_no DESC LIMIT 1`,
    [formTypeId]
  );
  if (!wf) return [];

  const [stages] = await db.query(
    `SELECT ws.*, ot.type_code AS office_type_code, ot.default_title_en AS default_office_title,
            ot.is_department_scoped, r.default_title AS default_role_title
       FROM workflow_stage ws
       JOIN office_type ot ON ot.office_type_id = ws.office_type_id
       JOIN role r ON r.role_id = ws.responsible_role_id
      WHERE ws.workflow_id = ?
      ORDER BY ws.sequence_no`,
    [wf.workflow_id]
  );
  return stages;
}

export async function findFormFields(formTypeId, db = getPool()) {
  const [rows] = await db.query(
    'SELECT * FROM form_field_definition WHERE form_type_id = ? ORDER BY sort_order',
    [formTypeId]
  );
  return rows;
}

export async function findDocumentRequirements(formTypeId, db = getPool()) {
  const [rows] = await db.query(
    'SELECT * FROM document_requirement WHERE form_type_id = ? ORDER BY sort_order',
    [formTypeId]
  );
  return rows;
}

export async function findPaymentTypes(formTypeId, db = getPool()) {
  const [rows] = await db.query(
    `SELECT pt.*, ot.type_code AS verify_office_type_code
       FROM payment_type pt
       JOIN office_type ot ON ot.office_type_id = pt.verify_office_type_id
      WHERE pt.form_type_id = ?
      ORDER BY pt.payment_type_id`,
    [formTypeId]
  );
  return rows;
}

export async function findOpenStudentRequests(studentId, db = getPool()) {
  const [rows] = await db.query(
    `SELECT request_id, form_type_id FROM clearance_request
      WHERE student_id = ? AND status IN ('DRAFT','IN_REVIEW','RETURNED')`,
    [studentId]
  );
  return rows;
}

export async function findActiveOfficesAndScopes(db = getPool()) {
  const [offices] = await db.query("SELECT * FROM office WHERE status = 'ACTIVE'");
  const [crossCollegeScopes] = await db.query(
    "SELECT * FROM cross_college_scope WHERE status = 'ACTIVE'"
  );
  return { offices, crossCollegeScopes };
}
