import { apiRequest } from '../client.js';

export function verifyRecord(qrToken) {
  return apiRequest(`/public/verify/${encodeURIComponent(qrToken)}`);
}
