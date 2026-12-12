# Phase 10: System Administrator Workspace + AI Knowledge Management

## 1. Goal and target date
- **Goal:** Build the System Administrator Interface (`UI-02`): platform console, colleges/departments/programs & College Admin creation, staff users & role assignments, read-only role matrix, display titles, versioned workflow editor, cross-college scopes, platform settings (general & reminders), CSV data import (incl. student sponsorship & academic status), global audit log, university announcements, **and AI Knowledge Management** (`UC-52`, `FR-132` to `FR-135`, droppable first).
- **Target date:** 21 Jan 2027 *(Post-Cut-Line)*.

## 2. Prerequisites
- Phase 09 complete (`phase 09 done`).
- Read `02_ROLES_AND_ROUTES.md` §5.5, `03_DATABASE_SCHEMA.sql` (§14 AI tables), `04_openapi.yaml` (`/admin/*`, `/admin/knowledge-documents*`, `/admin/ai-usage`), `05_PROJECT_STRUCTURE.md` (§4, §7), FR-009 to FR-017, FR-053, FR-117 to FR-124, FR-132 to FR-135, BR-075, BR-077.

## 3. In scope and out of scope
- **In scope:** Backend `services/importService.js` (`csv-parse`), `modules/admin/*`, `services/geminiService.js` (`@google/genai` File Search upload/poll/delete using `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FILE_SEARCH_STORE`), `jobs/aiIndexingJob.js`, `modules/ai/*` (admin knowledge endpoints & usage summary); Frontend `/admin` (`SA-01`), `/admin/colleges*` (`SA-03`–`SA-06`), `/admin/users*` (`SA-07`–`SA-09`), `/admin/roles` (`SA-10` read-only), `/admin/titles` (`SA-11`), `/admin/workflows*` (`SA-12`–`SA-14`), `/admin/cross-college` (`SA-15`), `/admin/settings` (`SA-16`, `SA-17`), `/admin/import` (`SA-20`), `/admin/audit` (`SA-22`), `/admin/announcements` (`SA-23`), `/admin/ai-knowledge` (Report Figure 7).
- **Out of scope:** Platform Monitoring (`SA-02`), Integrations (`SA-19`), Global Reports (`SA-21`), PDF Template tab (`SA-18`), permission-matrix editing (all post-pilot); Student AI Clearance Assistant panel `/ai/*` (Phase 11).

## 4. Task checklist (build order)
- [ ] Implement `backend/src/services/importService.js` (CSV validate + preview + commit for `COLLEGES`, `DEPARTMENTS`, `PROGRAMS`, `STUDENTS` incl. `sponsorship_status` & `academic_status`, FR-053, BR-052) and `modules/admin/*` (all `/admin/*` endpoints; enforce one active College Admin per college FR-010, role separation FR-042, last stage locked to `REGISTRAR` on workflow publish, `overdue_after_days > reminder_after_days`).
- [ ] Build frontend `src/api/endpoints/admin.js` and `src/features/system-admin/` core pages (`SA-01`, `SA-03`–`SA-17`, `SA-20`, `SA-22`, `SA-23`).
- [ ] *(AI Track — droppable first)* Implement `backend/src/services/geminiService.js` (File Search `uploadToFileSearchStore`, `operations.get`, `documents.delete`; reads `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FILE_SEARCH_STORE` from env only; never connects to MySQL).
- [ ] *(AI Track — droppable first)* Implement `backend/src/jobs/aiIndexingJob.js` and admin endpoints in `modules/ai/*` (`listKnowledgeDocuments`, `createKnowledgeDocument`, `getKnowledgeDocument`, `uploadKnowledgeVersion`, `approveKnowledgeVersion`, `retryKnowledgeIndexing`, `retireKnowledgeVersion`, `getAiUsageSummary`).
- [ ] *(AI Track — droppable first)* Build frontend `/admin/ai-knowledge` (`AiKnowledgePage.jsx`, Report Figure 7): upload official doc + metadata, approve with `approvalReference`, show status badge (`UPLOADED`, `PROCESSING`, `INDEXED`, `FAILED`, `ARCHIVED`), retry failed, upload new version / retire version, and view aggregate usage/failures/tokens (no student PII).
- [ ] Add integration tests covering college/user/workflow/import rules and AI knowledge lifecycle (`T-AI-02`, mocked Gemini SDK).

## 5. Tables and endpoints touched
- **Tables:** `college`, `department`, `program`, `user_account`, `student_profile`, `role`, `permission`, `role_permission`, `role_assignment`, `role_title`, `form_type`, `workflow_definition`, `workflow_stage`, `cross_college_scope`, `system_configuration`, `import_batch`, `import_row_error`, `announcement`, `audit_log`, `uploaded_file`, `knowledge_document`, `knowledge_document_version`, `chat_usage_log`.
- **Endpoints (`04_openapi.yaml`):** All `/admin/*` endpoints (dashboard, colleges, departments, programs, users, assignments, roles, display-titles, form-types, workflows, workflow-versions, cross-college-scopes, settings, imports, audit), `/manage/announcements*`, plus AI Knowledge endpoints: `GET/POST /admin/knowledge-documents`, `GET /admin/knowledge-documents/{documentId}`, `POST /admin/knowledge-documents/{documentId}/versions`, `POST .../approve`, `POST .../retry-index`, `POST .../retire`, `GET /admin/ai-usage`.

## 6. Screens
- **UI IDs:** `UI-02` System Administrator Interface (incl. AI Knowledge Management).
- **PNGs:** `SA-01`, `SA-03`–`SA-17`, `SA-20`, `SA-22`, `SA-23`; Report Figure 7 (AI Knowledge Management — no PNG in `design-reference/`).

## 7. Acceptance checks
1. System Admin registers a new college, creates its College Admin (creating a second active one returns `409 ADMIN_ALREADY_EXISTS`), imports a CSV of students (valid rows committed, bad domain rows listed in `import_row_error`), and edits/publishes a workflow draft (removing `REGISTRAR` as last stage fails `checkWorkflowDraft` with `409 WORKFLOW_INVALID`).
2. Editing a display title updates UI labels and writes an audit entry without changing `role_code` permissions or historical `audit_log.actor_title` (FR-119, FR-120).
3. System Admin cannot approve or return any clearance task (`403 FORBIDDEN`, FR-017).
4. *(AI Track)* Uploading an official PDF on `/admin/ai-knowledge` saves the original file in file storage and creates version 1 with `indexingStatus = UPLOADED`; approving with `approvalReference` transitions `PROCESSING` → `INDEXED` (mocked or live File Search); retiring sets `ARCHIVED` and deletes the document from File Search (FR-134). Non-System-Admin calls return `403`.
5. `GET /admin/ai-usage` returns aggregate counts/tokens with zero student message text or PII (FR-135).
6. `npm run lint` and `npm test` pass.

## 8. Drop-order position
- **Drop-order #1:** AI Knowledge Management (entire AI track dropped first if time runs short).
- **Drop-order #2:** Announcement publishing, display titles.
- **Drop-order #3:** Workflow editor editing controls (keep read-only active workflow view).

## 9. Commit message
`phase 10 done`
