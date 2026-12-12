import { apiRequest } from '../client.js';

export function signInWithGoogle(idToken) {
  return apiRequest('/auth/google', { method: 'POST', body: { idToken } });
}

export function listDevUsers() {
  return apiRequest('/auth/dev-users');
}

export function devLogin(email) {
  return apiRequest('/auth/dev-login', { method: 'POST', body: { email } });
}

export function logout() {
  return apiRequest('/auth/logout', { method: 'POST' });
}

export function getMe() {
  return apiRequest('/auth/me');
}
