// MSW handlers for optional frontend mock mode (VITE_USE_MOCKS=true ONLY).
// Never used in production or as a substitute for live MySQL integration tests.
import { http, HttpResponse } from 'msw';

const MOCK_STUDENT = {
  userId: 101,
  fullName: 'Abebe Bekele Tadesse',
  email: 'abebe.bekele@aau.edu.et',
  language: 'en',
  photoUrl: null,
  primaryRoleCode: 'ROLE_STUDENT',
  homePath: '/student',
  headerChip: 'College of Natural and Computational Sciences · Student',
  assignments: [
    {
      assignmentId: 301,
      roleCode: 'ROLE_STUDENT',
      roleTitle: 'Student',
      scopeType: 'COLLEGE',
      collegeId: 1,
      collegeCode: 'CNCS',
      officeId: null,
      officeTitle: null,
      validFrom: '2026-09-01',
      validUntil: null,
      status: 'ACTIVE',
    },
  ],
  college: {
    collegeId: 1,
    code: 'CNCS',
    name: 'College of Natural and Computational Sciences',
    campus: 'Arat Kilo',
  },
  office: null,
  student: {
    studentNumber: 'UGR/1234/14',
    level: 'UNDERGRADUATE',
    modality: 'REGULAR',
    isForeign: false,
  },
  unreadNotifications: 2,
  sessionExpiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
};

export const handlers = [
  http.get('/api/v1/health', () =>
    HttpResponse.json({ status: 'ok', database: 'up', time: new Date().toISOString() })
  ),
  http.get('/api/v1/auth/dev-users', () =>
    HttpResponse.json([
      {
        email: MOCK_STUDENT.email,
        fullName: MOCK_STUDENT.fullName,
        roleTitle: 'Student',
        collegeCode: 'CNCS',
      },
    ])
  ),
  http.post('/api/v1/auth/dev-login', () => HttpResponse.json(MOCK_STUDENT)),
  http.get('/api/v1/auth/me', () => HttpResponse.json(MOCK_STUDENT)),
  http.post('/api/v1/auth/logout', () => new HttpResponse(null, { status: 204 })),
];
