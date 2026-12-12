import { toMysqlDatetime } from '../utils/dates.js';

async function seedSingleRequest(conn, {
  referenceNo,
  studentEmail,
  formTypeCode,
  requestStatus,
  fieldData,
  pendingSequenceNo,
  returnedSequenceNo = null,
  returnReason = null,
  dates,
  ref,
  people,
}) {
  const [[existing]] = await conn.query(
    'SELECT request_id FROM clearance_request WHERE reference_no = ? LIMIT 1',
    [referenceNo]
  );
  if (existing) return null;

  const studentUserId = people?.userIds?.get(studentEmail);
  if (!studentUserId) return null;

  const formTypeId = ref.formIds.get(formTypeCode);
  const [[wf]] = await conn.query(
    "SELECT workflow_id FROM workflow_definition WHERE form_type_id = ? AND status = 'ACTIVE' LIMIT 1",
    [formTypeId]
  );
  const [[sp]] = await conn.query(
    'SELECT college_id, department_id FROM student_profile WHERE user_id = ? LIMIT 1',
    [studentUserId]
  );
  if (!wf || !sp) return null;

  const submittedAt = toMysqlDatetime(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000));
  const [reqRes] = await conn.query(
    `INSERT INTO clearance_request
       (reference_no, student_id, form_type_id, workflow_id, college_id, status, submitted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [referenceNo, studentUserId, formTypeId, wf.workflow_id, sp.college_id, requestStatus, submittedAt]
  );
  const requestId = Number(reqRes.insertId);

  await conn.query(
    `INSERT INTO request_version (request_id, version_no, kind, field_data, created_by)
     VALUES (?, 1, 'SUBMITTED', CAST(? AS JSON), ?)`,
    [requestId, JSON.stringify(fieldData), studentUserId]
  );

  const [stages] = await conn.query(
    `SELECT ws.stage_id, ws.sequence_no, ot.type_code
       FROM workflow_stage ws
       JOIN office_type ot ON ot.office_type_id = ws.office_type_id
      WHERE ws.workflow_id = ?
      ORDER BY ws.sequence_no`,
    [wf.workflow_id]
  );
  const [offices] = await conn.query(
    `SELECT o.office_id, o.college_id, o.scope_type, ot.type_code
       FROM office o
       JOIN office_type ot ON ot.office_type_id = o.office_type_id
      WHERE o.status = 'ACTIVE'`
  );
  const [ccsRows] = await conn.query(
    `SELECT ccs.office_id, ot.type_code, ccs.applies_to, ccs.campus
       FROM cross_college_scope ccs
       JOIN office_type ot ON ot.office_type_id = ccs.office_type_id
      WHERE ccs.form_type_id = ? AND ccs.status = 'ACTIVE'`,
    [formTypeId]
  );
  const [[colRow]] = await conn.query('SELECT campus FROM college WHERE college_id = ?', [
    sp.college_id,
  ]);

  let currentTaskId = null;
  let returnedTaskId = null;
  for (const s of stages) {
    const ccsMatch = ccsRows.find(
      (c) =>
        c.type_code === s.type_code &&
        (c.applies_to === 'ALL_COLLEGES' || (c.applies_to === 'CAMPUS' && c.campus === colRow?.campus))
    );
    const office = ccsMatch
      ? offices.find((o) => Number(o.office_id) === Number(ccsMatch.office_id))
      : offices.find(
          (o) =>
            o.type_code === s.type_code &&
            o.scope_type === 'COLLEGE' &&
            Number(o.college_id) === Number(sp.college_id)
        );
    if (!office) continue;

    let status = 'WAITING';
    if (returnedSequenceNo !== null) {
      status =
        s.sequence_no < returnedSequenceNo
          ? 'APPROVED'
          : s.sequence_no === returnedSequenceNo
            ? 'RETURNED'
            : 'WAITING';
    } else {
      status =
        s.sequence_no < pendingSequenceNo
          ? 'APPROVED'
          : s.sequence_no === pendingSequenceNo
            ? 'PENDING'
            : 'WAITING';
    }

    const [tRes] = await conn.query(
      `INSERT INTO clearance_task (request_id, stage_id, sequence_no, office_id, task_status, activated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [requestId, s.stage_id, s.sequence_no, office.office_id, status, status === 'WAITING' ? null : submittedAt]
    );
    if (status === 'PENDING') currentTaskId = Number(tRes.insertId);
    if (status === 'RETURNED') returnedTaskId = Number(tRes.insertId);
  }

  if (currentTaskId || returnedTaskId) {
    await conn.query('UPDATE clearance_request SET current_task_id = ? WHERE request_id = ?', [
      currentTaskId || returnedTaskId,
      requestId,
    ]);
  }

  if (returnedTaskId && returnReason) {
    const advisorId = people?.userIds?.get('girma.assefa@aau.edu.et') || studentUserId;
    await conn.query(
      `INSERT INTO approval_decision (task_id, decided_by, decision_type, reason, correct_item_ids, round_no)
       VALUES (?, ?, 'RETURNED', ?, JSON_ARRAY(1), 1)`,
      [returnedTaskId, advisorId, returnReason]
    );
  }

  return { requestId, formTypeId, dates };
}

/**
 * Seeds deterministic demo clearance requests using relative dates (08_SEED_DATA_AND_DEMO_SCRIPT.md §3):
 * 1. Lost ID (YYYY-LI-000001) pending Campus Police with Payment 1 submitted
 * 2. Evening (YYYY-EV-000001) returned by Faculty Advisor
 * 3. Graduate (YYYY-GR-000001) pending Kennedy Library (cross-college)
 */
export async function seedRequests(conn, dates, _org, ref, people) {
  let count = 0;

  // 1. Lost ID demo request
  const li = await seedSingleRequest(conn, {
    referenceNo: `${dates.activeYear}-LI-000001`,
    studentEmail: 'natnael.girma@aau.edu.et',
    formTypeCode: 'LOST_ID',
    requestStatus: 'IN_REVIEW',
    fieldData: {
      loss_date: dates.effectiveFrom,
      loss_place: 'Main Library Reading Room',
      loss_circumstances: 'Misplaced student ID card while studying.',
      loss_declaration: true,
    },
    pendingSequenceNo: 4, // Campus Police
    dates,
    ref,
    people,
  });
  if (li) {
    count += 1;
    const [[pt1]] = await conn.query(
      "SELECT payment_type_id FROM payment_type WHERE form_type_id = ? AND payment_code = 'WOREDA_POLICE' LIMIT 1",
      [li.formTypeId]
    );
    if (pt1) {
      await conn.query(
        `INSERT INTO payment_record
           (request_id, payment_type_id, payment_code, verification_status, receipt_no, receipt_date,
            station, amount_entered, expected_amount, expected_account)
         VALUES (?, ?, 'WOREDA_POLICE', 'SUBMITTED', '05-114-2208', ?, 'Woreda 05, Arada', 300.00, 300.00, 'Woreda / Sub-city Police (Cash)')`,
        [li.requestId, pt1.payment_type_id, dates.effectiveFrom]
      );
    }
  }

  // 2. Evening demo request (RETURNED by Faculty Advisor)
  const ev = await seedSingleRequest(conn, {
    referenceNo: `${dates.activeYear}-EV-000001`,
    studentEmail: 'dawit.teshome@aau.edu.et',
    formTypeCode: 'EVENING',
    requestStatus: 'RETURNED',
    fieldData: {
      last_class_date: dates.effectiveFrom,
      withdrawal_reason: 'PERSONAL',
      evening_note: 'Work schedule conflict during evening classes.',
    },
    pendingSequenceNo: 1,
    returnedSequenceNo: 1,
    returnReason: 'Please verify your exact last evening class attendance date with the department register.',
    dates,
    ref,
    people,
  });
  if (ev) count += 1;

  // 3. Graduate demo request (PENDING at Kennedy Library cross-college, CNCS owning college)
  const gr = await seedSingleRequest(conn, {
    referenceNo: `${dates.activeYear}-GR-000001`,
    studentEmail: 'mekdes.alemu@aau.edu.et',
    formTypeCode: 'GRADUATE',
    requestStatus: 'IN_REVIEW',
    fieldData: {
      clearance_trigger: 'GRADUATION',
      trigger_date: dates.effectiveFrom,
      thesis_status: 'DEFENDED_DEPOSITED',
    },
    pendingSequenceNo: 3, // Kennedy Library (cross-college)
    dates,
    ref,
    people,
  });
  if (gr) count += 1;

  return { seededRequests: count };
}
