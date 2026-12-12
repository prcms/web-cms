# Phase 06: Office Queue, Review, Registrar Completion, PDF/QR, Verify, and Notifications

## 1. Goal and target date
- **Goal:** Complete the minimum working end-to-end demo (**CUT LINE**): office dashboard, task queue, scoped task review, approve/return dialogs, decision confirmation, Registrar final approval & completion, PDF Completion Record with SHA-256 hash and QR code, public QR verification page (`UI-09`), staff photo upload, and in-app + email notifications & announcements.
- **Target date:** 7 Jan 2027 *(**CUT LINE**: Phases 1–6 deliver a full end-to-end working demo)*.

## 2. Prerequisites
- Phase 05 complete (`phase 05 done`).
- Read `02_ROLES_AND_ROUTES.md` §3, §5.1, §5.3, §6; `04_openapi.yaml` (`/office/*`, `/public/verify/*`, `/notifications*`, `/announcements*`, `/requests/*/completion*`, `/me/photo`).

## 3. In scope and out of scope
- **In scope:** Backend `engine/completion.js`, `services/pdfService.js` (`pdfkit`), `services/qrService.js` (`qrcode`), `services/notificationService.js`, `services/emailAdapter.js` (console/SMTP), `templates/completionRecord.js`, `templates/emails/*`; `modules/office/*` (dashboard, tasks, next, review, approve, return, decisions, registrar records), `modules/public/*`, `modules/notifications/*`, `modules/announcements/*`, `modules/lookups` (`/return-options`), `modules/me` (`POST /me/photo`), completion endpoints in `modules/requests/*`; Frontend Office Dashboard, Task Queue, Task Review (generic + Library + Registrar ready/blocked), Approve & Return dialogs, Decision Recorded, My Decisions, Registrar Completed Records & Detail, Student Completed Record (`/record`), Public Verify (`/verify`, `/verify/:qrToken`), `NotificationPanel` (bell) + `/notifications`, `/announcements`, staff photo upload on `/profile`.
- **Out of scope:** Lost ID payment verification & Campus Police access log (Phase 7), Kennedy cross-college UI polish & Evening/Graduate forms (Phase 8), College/System Admin consoles (Phases 9–10), background scheduler loop (Phase 11).

## 4. Task checklist (build order)
- [ ] Implement `services/emailAdapter.js` (`EMAIL_MODE=console|smtp`), `templates/emails/*`, `services/notificationService.js` (writes `IN_APP` + `EMAIL` rows; keeps `IN_APP` on email failure, BR-066), `modules/notifications/*`, and `modules/announcements/*`.
- [ ] Implement `services/qrService.js`, `templates/completionRecord.js`, `services/pdfService.js` (unique reference, official form number, full approver names DC-22, QR code, SHA-256 hash, no certificate-based signature in v1 BR-063), and `engine/completion.js` (sets `COMPLETED`, creates `college_record` with state `NEW`, notifies student & College Admin, BR-053).
- [ ] Implement `modules/lookups` (`getReturnOptions`), `modules/me` (`uploadMyPhoto` for staff only, DC-33), `modules/requests` (`getCompletion`, `downloadCompletionPdf`), `modules/public/*` (`verifyRecord`, rate-limited 30/min/IP, recomputes SHA-256, BR-060), and `modules/office/*` (`getOfficeDashboard`, `listOfficeTasks`, `getNextTask`, `getTaskReview`, `approveTask`, `returnTask`, `listMyDecisions`, `listRegistrarRecords`, `getRegistrarRecord`).
- [ ] Build frontend Office Workspace (`UI-05`, `UI-06`): Dashboard, Task Queue (with Registrar `Waiting` tab DC-34), Task Review (read-only prior approvals, data minimisation FR-029, helper checklist, Approve & Return dialogs), Decision Recorded, My Decisions, Registrar Completed Records & Detail.
- [ ] Build frontend Student Completed Record (`/student/requests/:id/record`), Public QR Verify (`/verify`, `/verify/:qrToken`), `NotificationPanel` + `/notifications`, `/announcements` (tabs per DC-23), and staff photo upload on `/profile`.
- [ ] Run full end-to-end Undergraduate test (`T-COMP-01`, `T-QR-01`, `T-RBAC-01`, `T-WF-04`, `T-WF-05`).

## 5. Tables and endpoints touched
- **Tables:** `clearance_task`, `task_checklist_answer`, `approval_decision`, `return_reason_category`, `correctable_item`, `checklist_item`, `completion_document`, `college_record`, `notification`, `announcement`, `announcement_text`, `announcement_read`, `request_history`, `audit_log`, `uploaded_file`.
- **Endpoints (`04_openapi.yaml`):** `GET /office/dashboard`, `GET /office/tasks`, `GET /office/tasks/next`, `GET /office/tasks/{taskId}`, `POST /office/tasks/{taskId}/approve`, `POST /office/tasks/{taskId}/return`, `GET /office/decisions`, `GET /office/records`, `GET /office/records/{requestId}`, `GET /lookups/return-options`, `GET /requests/{requestId}/completion`, `GET /requests/{requestId}/completion/pdf`, `GET /public/verify/{qrToken}`, `GET /notifications`, `POST /notifications/read-all`, `POST /notifications/{notificationId}/read`, `GET /announcements`, `POST /announcements/{announcementId}/read`, `POST /me/photo`.

## 6. Screens
- **UI IDs:** `UI-05` Operational Officer, `UI-06` Registrar Office, `UI-09` Public QR Verification, plus shared notifications/announcements & `UI-01` Completed Record.
- **PNGs:** `OFF-02`–`OFF-10`, `LIB-01`, `REG-01`–`REG-04`, `REG-06`–`REG-08`, `STU-02`, `STU-03`, `STU-53`, `M-03`, `M-04`, `M-23` (plus `/verify` per DC-28).

## 7. Acceptance checks
1. Full Undergraduate demo: Student submits → Department returns with reason → Student corrects & resubmits → Department, Student Services, Library, and Registrar approve sequentially → request becomes `COMPLETED`, PDF is generated, and `college_record` is created in state `NEW`.
2. Registrar attempting to approve while Library is still `PENDING` is blocked (`actions.canApprove = false` and API `409`).
3. Supervisors (`ROLE_COLLEGE_ADMIN`, `ROLE_SYSTEM_ADMIN`) calling `/office/tasks/:id/approve` or `/return` receive `403 FORBIDDEN`.
4. `GET /requests/:id/completion/pdf` streams a valid PDF with `X-Content-Hash`; `GET /public/verify/:qrToken` (no cookie) returns `valid: true, integrity: HASH_OK` without student number/phone/photo; modifying the PDF on disk causes `HASH_MISMATCH`; unknown token returns `404 { valid: false }`.
5. Every submission, approval, return, resubmission, and completion writes `IN_APP` and `EMAIL` notification rows and `audit_log` entries.
6. `npm run lint` and `npm test` pass.

## 8. Drop-order position
- **Never dropped** (completes the **CUT LINE**, Phases 1–6).

## 9. Commit message
`phase 06 done`
