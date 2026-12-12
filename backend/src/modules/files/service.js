import { ROLE_CODE } from '../../config/constants.js';
import { readStoredFileBytes } from '../../services/fileStorage.js';
import { Errors } from '../../utils/errors.js';
import {
  findFileWithRequest,
  officeHasActiveTaskOnRequest,
  logReceiptView,
} from './repo.js';

export async function loadAuthorizedFile(fileId, auth) {
  const fileRow = await findFileWithRequest(fileId);
  if (!fileRow) throw Errors.notFound();

  const isOwnerStudent =
    auth.roleCodes.includes(ROLE_CODE.STUDENT) &&
    Number(fileRow.student_id) === Number(auth.userId);

  let isAuthorizedOfficer = false;
  if (!isOwnerStudent) {
    const officeIds = auth.assignments
      .map((a) => a.office_id)
      .filter((id) => id !== null && id !== undefined)
      .map(Number);
    isAuthorizedOfficer = await officeHasActiveTaskOnRequest(officeIds, fileRow.request_id);
  }

  if (!isOwnerStudent && !isAuthorizedOfficer) {
    throw Errors.notFound();
  }

  if (isAuthorizedOfficer && fileRow.purpose === 'PAYMENT_EVIDENCE' && fileRow.request_id) {
    const item = auth.roleCodes.includes(ROLE_CODE.CAMPUS_POLICE_OFFICER)
      ? 'POLICE_RECEIPT'
      : 'PAYMENT_RECEIPT';
    await logReceiptView({
      viewerId: auth.userId,
      requestId: fileRow.request_id,
      studentId: fileRow.student_id,
      item,
      fileId: fileRow.file_id,
    });
  }

  const bytes = await readStoredFileBytes(fileRow);
  return {
    bytes,
    mimeType: fileRow.mime_type,
    originalName: fileRow.original_name,
  };
}
