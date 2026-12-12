import { getPool } from '../db/pool.js';
import { toIsoDate } from '../utils/dates.js';

/**
 * Sole reader of imported student academic records (00_OVERVIEW.md Rule 8, DC-02).
 * Never imports Express.
 */
export async function getStudent(studentId, { db = getPool() } = {}) {
  const [rows] = await db.query(
    `SELECT u.user_id, u.university_email, u.full_name, u.photo_file_id,
            sp.student_number, sp.college_id, sp.program_id, sp.department_id,
            sp.modality, sp.level, sp.is_foreign, sp.sponsorship_status, sp.academic_status,
            sp.year_class, sp.semester, sp.graduation_date,
            c.code AS college_code, c.name_en AS college_name, c.campus AS college_campus,
            p.name_en AS program_name, d.name_en AS department_name
       FROM student_profile sp
       JOIN user_account u ON u.user_id = sp.user_id
       JOIN college c ON c.college_id = sp.college_id
       JOIN program p ON p.program_id = sp.program_id
       LEFT JOIN department d ON d.department_id = sp.department_id
      WHERE sp.user_id = ?
      LIMIT 1`,
    [studentId]
  );

  const r = rows[0];
  if (!r) return null;

  return {
    userId: Number(r.user_id),
    studentNumber: r.student_number,
    fullName: r.full_name,
    email: r.university_email,
    college: {
      collegeId: Number(r.college_id),
      code: r.college_code,
      name: r.college_name,
      campus: r.college_campus,
    },
    programId: Number(r.program_id),
    program: r.program_name,
    departmentId: r.department_id ? Number(r.department_id) : null,
    department: r.department_name ?? null,
    modality: r.modality,
    level: r.level,
    isForeign: Boolean(r.is_foreign),
    sponsorshipStatus: r.sponsorship_status,
    academicStatus: r.academic_status,
    yearClass: r.year_class !== null ? Number(r.year_class) : null,
    semester: r.semester !== null ? Number(r.semester) : null,
    graduationDate: r.graduation_date
      ? r.graduation_date instanceof Date
        ? toIsoDate(r.graduation_date)
        : String(r.graduation_date)
      : null,
    photoUrl: r.photo_file_id ? `/api/v1/files/${r.photo_file_id}` : null,
  };
}
