import { apiRequest } from '../client.js';

export function getStudentDashboard() {
  return apiRequest('/student/dashboard');
}
