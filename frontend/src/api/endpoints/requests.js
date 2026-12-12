import { apiRequest } from '../client.js';

export function listMyRequests(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );
  const qs = new URLSearchParams(clean).toString();
  return apiRequest(qs ? `/requests?${qs}` : '/requests');
}

export function createRequest(typeCode) {
  return apiRequest('/requests', { method: 'POST', body: { typeCode } });
}

export function getMyRequest(requestId) {
  return apiRequest(`/requests/${requestId}`);
}

export function discardDraft(requestId) {
  return apiRequest(`/requests/${requestId}`, { method: 'DELETE' });
}

export function saveDraft(requestId, fieldData) {
  return apiRequest(`/requests/${requestId}/draft`, { method: 'PUT', body: { fieldData } });
}

export function uploadRequestDocument(requestId, file, requirementKey = null) {
  const form = new FormData();
  form.append('file', file);
  if (requirementKey) form.append('requirementKey', requirementKey);
  return apiRequest(`/requests/${requestId}/documents`, { method: 'POST', body: form });
}

export function removeRequestDocument(requestId, fileId) {
  return apiRequest(`/requests/${requestId}/documents/${fileId}`, { method: 'DELETE' });
}

export function submitRequest(requestId, declarationAccepted = true) {
  return apiRequest(`/requests/${requestId}/submit`, {
    method: 'POST',
    body: { declarationAccepted },
  });
}

export function cancelRequest(requestId, reason = null) {
  return apiRequest(`/requests/${requestId}/cancel`, { method: 'POST', body: { reason } });
}

export function resubmitRequest(requestId, { fieldData, explanation }) {
  return apiRequest(`/requests/${requestId}/resubmit`, {
    method: 'POST',
    body: { fieldData, explanation },
  });
}

export function getMyRequestHistory(requestId) {
  return apiRequest(`/requests/${requestId}/history`);
}

export function getCompletion(requestId) {
  return apiRequest(`/requests/${requestId}/completion`);
}

export function completionPdfUrl(requestId) {
  return `/api/v1/requests/${requestId}/completion/pdf`;
}

export function getMyPayments(requestId) {
  return apiRequest(`/requests/${requestId}/payments`);
}

export function submitPaymentEvidence(requestId, paymentCode, fields, file) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields || {})) {
    if (v !== undefined && v !== null && v !== '') form.append(k, String(v));
  }
  if (file) form.append('file', file);
  return apiRequest(`/requests/${requestId}/payments/${paymentCode}/evidence`, {
    method: 'PUT',
    body: form,
  });
}

export function getGateView(requestId) {
  return apiRequest(`/requests/${requestId}/gate`);
}
