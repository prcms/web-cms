# Phase 07: Lost Student ID Replacement (Two Payments, Campus Police, Gate Display)

## 1. Goal and target date
- **Goal:** Implement the Lost Student ID workflow (`LOST_ID`) on the generic engine: two independent configurable payments (`WOREDA_POLICE` 300 ETB cash verified by Campus Police; `ID_REPLACEMENT` 200 ETB digital with transaction ID verified by Registrar Office), Campus Police photo/receipt view logging (`record_view_log`) and access log, and the phone-sized Gate Display (no Gate Guard accounts).
- **Target date:** 11 Jan 2027 *(Post-Cut-Line)*.

## 2. Prerequisites
- Phase 06 complete (`phase 06 done`).
- Read `02_ROLES_AND_ROUTES.md` §5.2–5.3, `03_DATABASE_SCHEMA.sql` (§6, `record_view_log`, trigger `trg_payment_verification_bi`), `04_openapi.yaml` (payments, gate, Campus Police endpoints), BR-017, BR-039 to BR-049, FR-061 to FR-071, FR-080 to FR-083, FR-113.

## 3. In scope and out of scope
- **In scope:** Backend `engine/payments.js`, `modules/requests` (`getMyPayments`, `submitPaymentEvidence`, `getGateView`), `modules/office` (`verifyPaymentAndApprove`, `returnPaymentEvidence`, `getStudentPhotoForTask`, `listMyAccessLog`), `record_view_log` writes on officer receipt/photo access; Lost ID demo seed request (`08_SEED_DATA_AND_DEMO_SCRIPT.md` §3); Frontend Lost ID wizard Part I (with loss declaration) & Part II (Payment 1 upload), Payment 2 screen (`/payment/:paymentCode`), Gate Display (`/gate`), Campus Police Dashboard/Verify/Return Receipt/Access Log (`CP-01`–`CP-04`), Registrar Lost ID Payment 2 review (`REG-05`) and `Payment 2` queue tab.
- **Out of scope:** Payment gateway integration, automated bank/police receipt verification, Gate Guard accounts (explicitly excluded, BR-005, BR-046, BR-047).

## 4. Task checklist (build order)
- [ ] Implement `backend/src/engine/payments.js`: creates `WOREDA_POLICE` (`AWAITING_EVIDENCE`) in draft and `ID_REPLACEMENT` (`AWAITING_EVIDENCE`) when Registrar stage activates; snapshots `expected_amount` & `expected_account` from `lost_id.*` settings (college override → platform, DC-05); enforces `transaction_id` on `ID_REPLACEMENT` only (BR-044) and independent verification (BR-039, BR-045).
- [ ] Implement `getMyPayments`, `submitPaymentEvidence` (multipart with file versioning `replaces_file_id`, FR-071), and `getGateView` (minimal read-only payload, zero state changes, DC-21) in `modules/requests/*`.
- [ ] Implement `verifyPaymentAndApprove`, `returnPaymentEvidence`, `getStudentPhotoForTask` (writes `record_view_log` `STUDENT_PHOTO`, FR-113), and `listMyAccessLog` in `modules/office/*`; update `GET /files/{fileId}` to log `POLICE_RECEIPT`/`PAYMENT_RECEIPT` views.
- [ ] Seed Lost ID demo request (`YYYY-LI-000001`) in `backend/src/seed/requests.js`.
- [ ] Build frontend Lost ID student screens: Part I declaration, Part II Payment 1 (`PaymentEvidenceForm`), Payment 2 screen (copy-to-clipboard account, transaction ID), Gate Display (360–390 px card with "Not an approval" notice).
- [ ] Build frontend Campus Police screens (`CP-01`–`CP-04`) and Registrar `REG-05` Payment 2 review + `Payment 2` tab.
- [ ] Add integration tests (`T-PAY-01` to `T-PAY-04`, `T-GATE-01`).

## 5. Tables and endpoints touched
- **Tables:** `payment_type`, `payment_record`, `payment_verification`, `uploaded_file`, `record_view_log`, `clearance_request`, `clearance_task`, `approval_decision`, `request_history`, `audit_log`.
- **Endpoints (`04_openapi.yaml`):** `GET /requests/{requestId}/payments` (`getMyPayments`), `PUT /requests/{requestId}/payments/{paymentCode}/evidence` (`submitPaymentEvidence`), `GET /requests/{requestId}/gate` (`getGateView`), `POST /office/tasks/{taskId}/payment-verification/approve` (`verifyPaymentAndApprove`), `POST /office/tasks/{taskId}/payment-verification/return` (`returnPaymentEvidence`), `GET /office/tasks/{taskId}/student-photo` (`getStudentPhotoForTask`), `GET /office/access-log` (`listMyAccessLog`).

## 6. Screens
- **UI IDs:** `UI-01` Student Portal (Lost ID & Gate), `UI-05` Campus Police, `UI-06` Registrar Office (Payment 2).
- **PNGs:** `STU-40`–`STU-46`, `M-16`–`M-19`, `CP-01`–`CP-04`, `REG-05`.

## 7. Acceptance checks
1. Lost ID route resolves to Student Services → Kennedy Library → Student Business Affairs → Campus Police → Registrar (zero Bookstore Keeper or Sports Master stages, BR-017).
2. Campus Police verifying Payment 1 (`WOREDA_POLICE`) does **not** verify Payment 2 (`ID_REPLACEMENT`); Campus Police attempting to verify Payment 2 (or Registrar verifying Payment 1) is rejected by API and DB trigger `trg_payment_verification_bi`.
3. Submitting `transactionId` on `WOREDA_POLICE` is rejected (`422` / `ck_pr_txn`); Payment 2 instructions display configured fee (`200` ETB) and account from `lost_id.*` settings (DC-05).
4. Re-uploading a returned receipt retains the prior `uploaded_file` row (`is_current = 0`) linked via `replaces_file_id`.
5. Campus Police opening student photo or police receipt writes an append-only `record_view_log` row visible on `/office/access-log`.
6. `/student/requests/:id/gate` renders cleanly at `360 px`, shows the actual request status and "Not an approval" notice, and makes zero DB state changes.
7. `npm run lint` and `npm test` pass.

## 8. Drop-order position
- **Not in drop order** (core pilot workflow; keep unless advisor approves scope reduction).

## 9. Commit message
`phase 07 done`
