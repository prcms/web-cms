import { apiRequest } from '../client.js';

function toQuery(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );
  const qs = new URLSearchParams(clean).toString();
  return qs ? `?${qs}` : '';
}

export function listNotifications(params = {}) {
  return apiRequest(`/notifications${toQuery(params)}`);
}

export function markAllNotificationsRead() {
  return apiRequest('/notifications/read-all', { method: 'POST' });
}

export function markNotificationRead(notificationId) {
  return apiRequest(`/notifications/${notificationId}/read`, { method: 'POST' });
}

export function listAnnouncements(params = {}) {
  return apiRequest(`/announcements${toQuery(params)}`);
}

export function markAnnouncementRead(announcementId) {
  return apiRequest(`/announcements/${announcementId}/read`, { method: 'POST' });
}
