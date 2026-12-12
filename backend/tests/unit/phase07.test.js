import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { loadEnv } from '../../src/config/env.js';
import { PAYMENT_CODE, ROLE_CODE } from '../../src/config/constants.js';
import {
  assertOfficerMatchesPayment,
  validatePaymentEvidencePayload,
} from '../../src/engine/payments.js';
import { createApp } from '../../src/app.js';

describe('Phase 07: Lost ID payment rules (BR-044, BR-045, ck_pr_txn) and Campus Police RBAC', () => {
  it('rejects transactionId on WOREDA_POLICE and requires it on ID_REPLACEMENT (BR-044, ck_pr_txn)', () => {
    const badPolice = validatePaymentEvidencePayload(PAYMENT_CODE.WOREDA_POLICE, {
      receiptNo: '05-114-2208',
      receiptDate: '2026-12-03',
      station: 'Woreda 05, Arada',
      amountEntered: 300,
      transactionId: 'FT12345',
    });
    expect(badPolice.some((d) => d.field === 'transactionId')).toBe(true);

    const goodPolice = validatePaymentEvidencePayload(PAYMENT_CODE.WOREDA_POLICE, {
      receiptNo: '05-114-2208',
      receiptDate: '2026-12-03',
      station: 'Woreda 05, Arada',
      amountEntered: 300,
    });
    expect(goodPolice).toEqual([]);

    const missingTxn = validatePaymentEvidencePayload(PAYMENT_CODE.ID_REPLACEMENT, {
      paymentDate: '2026-12-04',
      amountEntered: 200,
    });
    expect(missingTxn.some((d) => d.field === 'transactionId')).toBe(true);

    const badStationOnDigital = validatePaymentEvidencePayload(PAYMENT_CODE.ID_REPLACEMENT, {
      transactionId: 'FT26341K2W8P',
      paymentDate: '2026-12-04',
      amountEntered: 200,
      station: 'Woreda 05',
    });
    expect(badStationOnDigital.some((d) => d.field === 'station')).toBe(true);

    const goodDigital = validatePaymentEvidencePayload(PAYMENT_CODE.ID_REPLACEMENT, {
      transactionId: 'FT26341K2W8P',
      paymentDate: '2026-12-04',
      amountEntered: 200,
    });
    expect(goodDigital).toEqual([]);
  });

  it('prevents cross-verification between Campus Police and Registrar (BR-045)', () => {
    expect(() =>
      assertOfficerMatchesPayment(PAYMENT_CODE.WOREDA_POLICE, 'REGISTRAR')
    ).toThrowError(/Campus Police/i);
    expect(() =>
      assertOfficerMatchesPayment(PAYMENT_CODE.ID_REPLACEMENT, 'CAMPUS_POLICE')
    ).toThrowError(/Registrar/i);

    expect(() =>
      assertOfficerMatchesPayment(PAYMENT_CODE.WOREDA_POLICE, 'CAMPUS_POLICE')
    ).not.toThrow();
    expect(() =>
      assertOfficerMatchesPayment(PAYMENT_CODE.ID_REPLACEMENT, 'REGISTRAR')
    ).not.toThrow();
  });

  it('restricts student-photo and access-log to ROLE_CAMPUS_POLICE_OFFICER and payment verification to Campus Police / Registrar', async () => {
    const env = loadEnv({ NODE_ENV: 'test', DEV_LOGIN_ENABLED: 'false' });

    const regSession = (req, _res, next) => {
      req.auth = { userId: 12, roleCodes: [ROLE_CODE.REGISTRAR_OFFICER], assignments: [] };
      next();
    };
    const regApp = createApp(env, { sessionMiddleware: regSession });
    expect((await request(regApp).get('/api/v1/office/tasks/1/student-photo')).status).toBe(403);
    expect((await request(regApp).get('/api/v1/office/access-log')).status).toBe(403);

    const deptSession = (req, _res, next) => {
      req.auth = { userId: 15, roleCodes: [ROLE_CODE.DEPARTMENT_OFFICER], assignments: [] };
      next();
    };
    const deptApp = createApp(env, { sessionMiddleware: deptSession });
    const pvApprove = await request(deptApp)
      .post('/api/v1/office/tasks/1/payment-verification/approve')
      .set('X-Requested-With', 'aau-clearance')
      .send({});
    expect(pvApprove.status).toBe(403);
  });
});
