import { apiRequest } from '../client.js';

function toQuery(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );
  const qs = new URLSearchParams(clean).toString();
  return qs ? `?${qs}` : '';
}

export function getAdminDashboard() {
  return apiRequest('/admin/dashboard');
}

export function listColleges(params = {}) {
  return apiRequest(`/admin/colleges${toQuery(params)}`);
}

export function createCollege(payload) {
  return apiRequest('/admin/colleges', { method: 'POST', body: payload });
}

export function getCollegeDetail(collegeId) {
  return apiRequest(`/admin/colleges/${collegeId}`);
}

export function createCollegeAdministrator(collegeId, payload) {
  return apiRequest(`/admin/colleges/${collegeId}/administrator`, {
    method: 'POST',
    body: payload,
  });
}

export function listStaffUsers(params = {}) {
  return apiRequest(`/admin/users${toQuery(params)}`);
}

export function deactivateUser(userId) {
  return apiRequest(`/admin/users/${userId}/deactivate`, { method: 'POST' });
}

export function getRoleMatrix() {
  return apiRequest('/admin/roles');
}

export function listDisplayTitles() {
  return apiRequest('/admin/display-titles');
}

export function setDisplayTitle(roleId, title) {
  return apiRequest(`/admin/display-titles/${roleId}`, { method: 'PUT', body: { title } });
}

export function listWorkflows() {
  return apiRequest('/admin/workflows');
}

export function getWorkflowDetail(typeCode) {
  return apiRequest(`/admin/workflows/${typeCode}`);
}

export function listCrossCollegeScopes() {
  return apiRequest('/admin/cross-college-scopes');
}

export function getPlatformSettings() {
  return apiRequest('/admin/settings');
}

export function updatePlatformSettings(payload) {
  return apiRequest('/admin/settings', { method: 'PATCH', body: payload });
}

export function listImports() {
  return apiRequest('/admin/imports');
}

export function uploadImportCsv(dataset, file) {
  const form = new FormData();
  form.append('dataset', dataset);
  form.append('file', file);
  return apiRequest('/admin/imports', { method: 'POST', body: form });
}

export function commitImportBatch(batchId) {
  return apiRequest(`/admin/imports/${batchId}/commit`, { method: 'POST' });
}

export function listGlobalAudit(params = {}) {
  return apiRequest(`/admin/audit${toQuery(params)}`);
}

// AI Knowledge Management (Phase 10, droppable first)
export function listKnowledgeDocuments() {
  return apiRequest('/admin/knowledge-documents');
}

export function getKnowledgeDocument(documentId) {
  return apiRequest(`/admin/knowledge-documents/${documentId}`);
}

export function createKnowledgeDocument(fields, file) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields || {})) {
    if (v !== undefined && v !== null && v !== '') form.append(k, String(v));
  }
  form.append('file', file);
  return apiRequest('/admin/knowledge-documents', { method: 'POST', body: form });
}

export function approveKnowledgeVersion(documentId, versionId, approvalReference) {
  return apiRequest(`/admin/knowledge-documents/${documentId}/versions/${versionId}/approve`, {
    method: 'POST',
    body: { approvalReference },
  });
}

export function retryKnowledgeIndexing(documentId, versionId) {
  return apiRequest(`/admin/knowledge-documents/${documentId}/versions/${versionId}/retry-index`, {
    method: 'POST',
  });
}

export function retireKnowledgeVersion(documentId, versionId) {
  return apiRequest(`/admin/knowledge-documents/${documentId}/versions/${versionId}/retire`, {
    method: 'POST',
  });
}

export function getAiUsageSummary() {
  return apiRequest('/admin/ai-usage');
}
