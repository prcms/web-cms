# Phase 05: Student Side and Undergraduate Clearance (Engine Proof)

## 1. Goal and target date
- **Goal:** Build the complete Student Portal (`UI-01`) for the Undergraduate workflow—dashboard, 4-step dynamic request wizard, supporting document upload, submission confirmation, status tracking list, request detail (4 tabs + cancel), and return correction & resubmission—proving the generic workflow engine end to end.
- **Target date:** 2 Jan 2027 *(Inside Cut Line 1–6)*.

## 2. Prerequisites
- Phase 04 complete (`phase 04 done`).
- Read `02_ROLES_AND_ROUTES.md` §5.2 & §7, `04_openapi.yaml` (`/student/dashboard`, `/requests*`, `/files/{fileId}`), `07_DESIGN_TOKENS_AND_COMPONENTS.md` (DC-01 to DC-03, DC-07, DC-17, DC-25, DC-31).

## 3. In scope and out of scope
- **In scope:** Backend `fileStorage.js` (local disk / optional `stored_file_blob` + SHA-256 checksum), `middleware/upload.js` (MIME & size from `system_configuration`), `engine/nextStep.js`, `modules/student/*`, `modules/requests/*` (draft CRUD, documents, submit, cancel, resubmit, history), `modules/files/*`; seed requests in `backend/src/seed/requests.js` for Undergraduate; Frontend Student Dashboard, 4-step dynamic wizard (`DynamicForm`, `FieldRenderer`, `ReviewSummary`, `RouteCard`, `DocumentUploader`), Submission Confirmation, Status Tracking List, Request Detail (Progress, Details, Documents, History), Correct & Resubmit.
- **Out of scope:** Completion PDF & QR verify (Phase 6), Lost ID payments & gate display (Phase 7), Evening & Graduate form screens (Phase 8), AI Clearance Assistant panel (Phase 11).

## 4. Task checklist (build order)
- [ ] Implement `backend/src/services/fileStorage.js` (`STORAGE_DRIVER=local|database`, SHA-256 hash, version chain `replaces_file_id`, FR-071) and `middleware/upload.js` (reads `upload.allowed_mime`, `upload.max_mb`, returns `413`/`415`).
- [ ] Implement `backend/src/engine/nextStep.js` and `modules/files/*` (`GET /files/{fileId}` enforcing owner or active-office-task scope, `404` otherwise).
- [ ] Implement `modules/student/*` (`getStudentDashboard`, KPI counts per DC-25/DC-26) and `modules/requests/*` (`listMyRequests`, `createRequest`, `getMyRequest`, `discardDraft`, `saveDraft`, `uploadRequestDocument`, `removeRequestDocument`, `submitRequest`, `cancelRequest`, `resubmitRequest`, `getMyRequestHistory`).
- [ ] Populate Undergraduate demo requests in `backend/src/seed/requests.js` (`08_SEED_DATA_AND_DEMO_SCRIPT.md` §3).
- [ ] Build frontend `src/api/endpoints/student.js` & `requests.js`, reusable student form components (`DynamicForm`, `FieldRenderer`, `ReviewSummary`, `RouteCard`, `DocumentUploader`), and pages: Dashboard (`/student`), Step 1–4 wizard (`/student/request/:typeCode`, `/edit/part-1`, `/edit/part-2`, `/edit/review`, `/submitted`), Status list (`/student/requests`), Detail (`/student/requests/:requestId`), Correct & Resubmit (`/student/requests/:requestId/correct`).
- [ ] Add integration & frontend unit tests covering draft, validation errors, file upload rejection (`413`/`415`), submit, cancel-before-decision, and selective field unlocking on `/correct` (DC-31).

## 5. Tables and endpoints touched
- **Tables:** `clearance_request`, `request_version`, `clearance_task`, `request_history`, `uploaded_file`, `stored_file_blob`, `form_field_definition`, `document_requirement`, `correctable_item`, `audit_log`.
- **Endpoints (`04_openapi.yaml`):** `GET /student/dashboard` (`getStudentDashboard`), `GET/POST /requests` (`listMyRequests`, `createRequest`), `GET/DELETE /requests/{requestId}` (`getMyRequest`, `discardDraft`), `PUT /requests/{requestId}/draft` (`saveDraft`), `POST /requests/{requestId}/documents` (`uploadRequestDocument`), `DELETE /requests/{requestId}/documents/{fileId}` (`removeRequestDocument`), `POST /requests/{requestId}/submit` (`submitRequest`), `POST /requests/{requestId}/cancel` (`cancelRequest`), `POST /requests/{requestId}/resubmit` (`resubmitRequest`), `GET /requests/{requestId}/history` (`getMyRequestHistory`), `GET /files/{fileId}` (`getFile`).

## 6. Screens
- **UI IDs:** `UI-01` Student Portal.
- **PNGs:** `STU-01`, `M-01`, `STU-10`–`STU-14`, `M-08`–`M-13`, `STU-50`–`STU-52`, `M-20`–`M-22`.

## 7. Acceptance checks
1. Abebe (`UGR/1234/14`, CNCS, non-foreign) starts `UNDERGRADUATE`, sees locked Part I record fields (DC-03) and Financial Services as `Not applicable` (DC-07), saves draft, uploads a PDF (`≤ 5 MB`), ticks declaration, submits → gets `YYYY-UG-NNNNNN` and status `IN_REVIEW` at Department Office.
2. Attempting a second open `UNDERGRADUATE` request returns `409 OPEN_REQUEST_EXISTS`; uploading a `.exe` or `> 5 MB` file returns `415`/`413`.
3. Student B calling `GET /requests/{studentA_id}` or `GET /files/{studentA_file}` receives `404 NOT_FOUND`.
4. On a `RETURNED` request, `/correct` displays the officer's reason verbatim and unlocks **only** the flagged `correctable_item` fields (DC-31); resubmitting returns the task to the returning office (`round_no + 1`, BR-032).
5. Student can cancel an `IN_REVIEW` request before any office decides (DC-17), and receives `409 CANCEL_NOT_ALLOWED` after an office has decided.
6. Mobile `360 px` check on wizard & detail pages has zero horizontal scroll and sticky action bar works.
7. `npm run lint` and `npm test` pass.

## 8. Drop-order position
- **Never dropped** (inside Cut Line, Phases 1–6).

## 9. Commit message
`phase 05 done`
