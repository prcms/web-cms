import { apiRequest } from '../client.js';

export function listForms() {
  return apiRequest('/forms');
}

export function suggestForm({ level, modality }) {
  const q = new URLSearchParams({ level, modality }).toString();
  return apiRequest(`/forms/suggest?${q}`);
}

export function getFormDefinition(typeCode) {
  return apiRequest(`/forms/${encodeURIComponent(typeCode)}`);
}
