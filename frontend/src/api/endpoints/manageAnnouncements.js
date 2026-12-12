import { apiRequest } from '../client.js';

export function listManagedAnnouncements() {
  return apiRequest('/manage/announcements');
}

export function createAnnouncement(payload) {
  return apiRequest('/manage/announcements', { method: 'POST', body: payload });
}

export function updateAnnouncement(announcementId, payload) {
  return apiRequest(`/manage/announcements/${announcementId}`, { method: 'PATCH', body: payload });
}

export function deleteAnnouncementDraft(announcementId) {
  return apiRequest(`/manage/announcements/${announcementId}`, { method: 'DELETE' });
}

export function publishAnnouncement(announcementId) {
  return apiRequest(`/manage/announcements/${announcementId}/publish`, { method: 'POST' });
}

export function unpublishAnnouncement(announcementId) {
  return apiRequest(`/manage/announcements/${announcementId}/unpublish`, { method: 'POST' });
}
