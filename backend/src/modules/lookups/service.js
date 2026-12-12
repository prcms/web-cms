import { ROLE_CODE } from '../../config/constants.js';
import { findOfficeTypes, findPilotRoles, findActiveColleges } from './repo.js';

export async function listOfficeTypes() {
  const rows = await findOfficeTypes();
  return rows.map((r) => ({
    typeCode: r.typeCode,
    defaultTitle: r.defaultTitle,
    defaultRoleCode: r.defaultRoleCode,
    isDepartmentScoped: Boolean(r.isDepartmentScoped),
  }));
}

export async function listRoles() {
  const rows = await findPilotRoles();
  return rows.map((r) => ({
    roleCode: r.roleCode,
    title: r.title,
    isApproving: Boolean(r.isApproving),
  }));
}

export async function listCollegesForAuth(auth) {
  const isSysAdmin = auth.roleCodes.includes(ROLE_CODE.SYSTEM_ADMIN);
  const collegeId = isSysAdmin ? null : auth.primaryAssignment?.college_id ?? null;
  const rows = await findActiveColleges(collegeId);
  return rows.map((r) => ({
    collegeId: Number(r.collegeId),
    code: r.code,
    name: r.name,
    campus: r.campus,
  }));
}
