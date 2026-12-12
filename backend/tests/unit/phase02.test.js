import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { loadEnv } from '../../src/config/env.js';
import { ROLE_CODE } from '../../src/config/constants.js';
import { verifyGoogleIdToken } from '../../src/services/googleVerifier.js';
import { signSessionToken, verifySessionToken } from '../../src/services/sessionService.js';
import { requireRole } from '../../src/middleware/requireRole.js';
import { assertOwnStudent, assertOwnCollege, assertOwnOffice } from '../../src/middleware/scope.js';
import { createRateLimiter } from '../../src/middleware/rateLimit.js';
import { profileUpdateSchema } from '../../src/modules/me/schemas.js';
import { createApp } from '../../src/app.js';

describe('Phase 02: auth services, CSRF, RBAC, scope, and profile validation', () => {
  const testEnv = loadEnv({ NODE_ENV: 'test', DEV_LOGIN_ENABLED: 'false' });

  it('T-AUTH-01: rejects non-@aau.edu.et Google tokens with 403 DOMAIN_NOT_ALLOWED', async () => {
    await expect(
      verifyGoogleIdToken('mock-token', {
        env: testEnv,
        verifyFn: async () => ({
          email: 'student@gmail.com',
          sub: 'google-sub-1',
          email_verified: true,
        }),
      })
    ).rejects.toMatchObject({ status: 403, code: 'DOMAIN_NOT_ALLOWED' });

    const ok = await verifyGoogleIdToken('mock-token', {
      env: testEnv,
      verifyFn: async () => ({
        email: 'Abebe.Bekele@AAU.EDU.ET',
        sub: 'google-sub-2',
        email_verified: true,
      }),
    });
    expect(ok).toEqual({
      email: 'abebe.bekele@aau.edu.et',
      googleSubject: 'google-sub-2',
      fullName: 'abebe.bekele@aau.edu.et',
    });
  });

  it('T-AUTH-03: distinguishes valid, missing, and expired session JWTs', () => {
    const { token } = signSessionToken(
      { userId: 101, roleCode: ROLE_CODE.STUDENT },
      { env: testEnv, inactivityMinutes: 30 }
    );
    expect(verifySessionToken(token, { env: testEnv })).toMatchObject({
      userId: 101,
      roleCode: ROLE_CODE.STUDENT,
    });

    expect(() => verifySessionToken(null, { env: testEnv })).toThrowError();
    const expired = jwt.sign({ sub: '101', roleCode: ROLE_CODE.STUDENT }, testEnv.SESSION_JWT_SECRET, {
      expiresIn: -10,
    });
    expect(() => verifySessionToken(expired, { env: testEnv })).toThrow(
      /session ended/i
    );
  });

  it('T-CSRF-01: rejects mutating requests without X-Requested-With: aau-clearance', async () => {
    const app = createApp(testEnv);
    const res = await request(app).post('/api/v1/auth/google').send({ idToken: '1234567890' });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_REJECTED');
  });

  it('T-RBAC-01: refuses supervisors and students on OFFICE_ROLES routes (BR-007, FR-017)', () => {
    const guard = requireRole('OFFICE_ROLES');
    for (const forbiddenRole of [
      ROLE_CODE.COLLEGE_ADMIN,
      ROLE_CODE.SYSTEM_ADMIN,
      ROLE_CODE.STUDENT,
    ]) {
      let captured = null;
      guard({ auth: { roleCodes: [forbiddenRole] } }, {}, (err) => {
        captured = err;
      });
      expect(captured).toMatchObject({ status: 403, code: 'FORBIDDEN' });
    }

    let okErr = null;
    guard({ auth: { roleCodes: [ROLE_CODE.REGISTRAR_OFFICER] } }, {}, (err) => {
      okErr = err ?? null;
    });
    expect(okErr).toBeNull();
  });

  it('T-RBAC-03: scope helpers throw 404 NOT_FOUND for out-of-scope access', () => {
    const cncsAdmin = {
      userId: 10,
      roleCodes: [ROLE_CODE.COLLEGE_ADMIN],
      assignments: [{ college_id: 1, office_id: null }],
    };
    expect(() => assertOwnCollege(cncsAdmin, 1)).not.toThrow();
    expect(() => assertOwnCollege(cncsAdmin, 2)).toThrowError(/Not found/i);
    expect(() => assertOwnStudent({ userId: 101 }, 102)).toThrowError(/Not found/i);
    expect(() => assertOwnOffice({ assignments: [{ office_id: 5 }] }, 6)).toThrowError(/Not found/i);
  });

  it('enforces rate limiting with 429 RATE_LIMITED', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 2 });
    const req = { ip: '127.0.0.1' };
    const errs = [];
    for (let i = 0; i < 3; i += 1) {
      limiter(req, {}, (err) => errs.push(err ?? null));
    }
    expect(errs[0]).toBeNull();
    expect(errs[1]).toBeNull();
    expect(errs[2]).toMatchObject({ status: 429, code: 'RATE_LIMITED' });
  });

  it('rejects locked identity fields on PATCH /me/profile schema validation', () => {
    const ok = profileUpdateSchema.safeParse({
      phone: '+251 91 123 4567',
      language: 'en',
      notifyInApp: true,
      notifyEmail: false,
      digestMode: 'NONE',
    });
    expect(ok.success).toBe(true);

    const lockedAttempt = profileUpdateSchema.safeParse({
      fullName: 'Tampered Name',
      phone: '+251 91 123 4567',
    });
    expect(lockedAttempt.success).toBe(false);
  });

  it('returns 204 on POST /auth/logout with valid CSRF and injected session', async () => {
    const fakeSession = (req, _res, next) => {
      req.auth = {
        userId: 101,
        roleCodes: [ROLE_CODE.STUDENT],
        assignments: [],
      };
      next();
    };
    const app = createApp(testEnv, { sessionMiddleware: fakeSession });
    const res = await request(app)
      .post('/api/v1/auth/logout')
      .set('X-Requested-With', 'aau-clearance');
    expect(res.status).toBe(204);
  });
});
