import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';
import { ROLE_PRIORITY, homePathForRole } from '../config/constants.js';
import { configService } from './configService.js';
import { Errors, ERROR_CODES } from '../utils/errors.js';
import { addMinutes, toIsoDate } from '../utils/dates.js';

export function pickPrimaryAssignment(assignments) {
  if (!assignments.length) return null;
  const sorted = [...assignments].sort((a, b) => {
    const ai = ROLE_PRIORITY.indexOf(a.role_code);
    const bi = ROLE_PRIORITY.indexOf(b.role_code);
    return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
  });
  return sorted[0];
}

export function buildHeaderChip(primary, college, resolvedRoleTitle, resolvedOfficeTitle) {
  if (!primary) return '';
  const roleLabel = resolvedRoleTitle || primary.default_title;
  const officeLabel = resolvedOfficeTitle || primary.office_title;
  if (officeLabel && college) {
    return `${college.name} · ${officeLabel}`;
  }
  if (officeLabel) {
    return `Addis Ababa University · ${officeLabel}`;
  }
  if (college) {
    return `${college.name} · ${roleLabel}`;
  }
  return `Addis Ababa University · ${roleLabel}`;
}

export async function getInactivityMinutes(db = undefined) {
  try {
    const val = await configService.get('session.inactivity_minutes', db ? { db } : {});
    return Number(val) || 30;
  } catch {
    return 30;
  }
}

export function signSessionToken({ userId, roleCode }, { env = getEnv(), inactivityMinutes = 30 } = {}) {
  const expiresAt = addMinutes(new Date(), inactivityMinutes);
  const token = jwt.sign(
    {
      sub: String(userId),
      roleCode,
    },
    env.SESSION_JWT_SECRET,
    { expiresIn: `${inactivityMinutes}m` }
  );
  return {
    token,
    maxAgeMs: inactivityMinutes * 60 * 1000,
    expiresAt,
  };
}

export function verifySessionToken(token, { env = getEnv() } = {}) {
  if (!token) {
    throw Errors.unauthenticated(ERROR_CODES.UNAUTHENTICATED, 'Sign in required.');
  }
  try {
    const decoded = jwt.verify(token, env.SESSION_JWT_SECRET);
    const userId = Number(decoded.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      throw Errors.unauthenticated(ERROR_CODES.UNAUTHENTICATED, 'Invalid session.');
    }
    return {
      userId,
      roleCode: decoded.roleCode,
      exp: decoded.exp,
    };
  } catch (err) {
    if (err?.name === 'TokenExpiredError') {
      throw Errors.unauthenticated(
        ERROR_CODES.SESSION_EXPIRED,
        'Your session ended after inactivity. Please sign in again.'
      );
    }
    if (err?.code) throw err;
    throw Errors.unauthenticated(ERROR_CODES.UNAUTHENTICATED, 'Invalid session.');
  }
}

export function cookieOptions({ env = getEnv(), maxAgeMs }) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: maxAgeMs,
    path: '/',
  };
}

export function buildSessionUser({
  user,
  assignments,
  student,
  unreadNotifications,
  expiresAt,
  roleTitles = new Map(),
}) {
  const primary = pickPrimaryAssignment(assignments);
  if (!primary) {
    throw Errors.forbidden(ERROR_CODES.NO_ROLE, 'No role is assigned to this account.');
  }

  const college = primary.college_id
    ? {
        collegeId: Number(primary.college_id),
        code: primary.college_code,
        name: primary.college_name,
        campus: primary.college_campus,
      }
    : student
      ? {
          collegeId: Number(student.college_id),
          code: student.college_code,
          name: student.college_name,
          campus: student.college_campus,
        }
      : null;

  const primaryRoleTitle = roleTitles.get(primary.role_code) || primary.default_title;

  return {
    userId: Number(user.user_id),
    fullName: user.full_name,
    email: user.university_email,
    language: user.language,
    photoUrl: user.photo_file_id ? `/api/v1/files/${user.photo_file_id}` : null,
    primaryRoleCode: primary.role_code,
    homePath: homePathForRole(primary.role_code),
    headerChip: buildHeaderChip(primary, college, primaryRoleTitle, primary.office_title),
    assignments: assignments.map((a) => ({
      assignmentId: Number(a.assignment_id),
      roleCode: a.role_code,
      roleTitle: roleTitles.get(a.role_code) || a.default_title,
      scopeType: a.scope_type,
      collegeId: a.college_id ? Number(a.college_id) : null,
      collegeCode: a.college_code ?? null,
      officeId: a.office_id ? Number(a.office_id) : null,
      officeTitle: a.office_title ?? null,
      validFrom: a.valid_from instanceof Date ? toIsoDate(a.valid_from) : String(a.valid_from),
      validUntil: a.valid_until
        ? a.valid_until instanceof Date
          ? toIsoDate(a.valid_until)
          : String(a.valid_until)
        : null,
      status: a.status,
    })),
    college,
    office: primary.office_id
      ? {
          officeId: Number(primary.office_id),
          title: primary.office_title,
          officeTypeCode: primary.office_type_code ?? null,
          scopeType: primary.office_scope_type ?? null,
        }
      : null,
    student: student
      ? {
          studentNumber: student.student_number,
          level: student.level,
          modality: student.modality,
          isForeign: Boolean(student.is_foreign),
          sponsorshipStatus: student.sponsorship_status,
          academicStatus: student.academic_status,
        }
      : null,
    unreadNotifications: Number(unreadNotifications ?? 0),
    sessionExpiresAt: expiresAt.toISOString(),
  };
}
