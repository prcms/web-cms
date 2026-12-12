# Phase 04: Generic Workflow Engine

## 1. Goal and target date
- **Goal:** Build the Express-free generic workflow engine (`backend/src/engine/*`), audit/history services, transaction helper, and `/forms*` + `/lookups/*` endpoints so all four clearance types run on one configuration-driven engine with zero hard-coded routes or form rules.
- **Target date:** 29 Dec 2026 *(Inside Cut Line 1–6)*.

## 2. Prerequisites
- Phase 03 complete (`phase 03 done`).
- Read `01_JOURNEY_MAP.md`, `03_DATABASE_SCHEMA.sql` (§4–5), `04_openapi.yaml` (`/forms*`, `/lookups/*`), `05_PROJECT_STRUCTURE.md` (§2).

## 3. In scope and out of scope
- **In scope:** `backend/src/db/tx.js` (`withTransaction` with deadlock retry); `backend/src/engine/` (`index.js`, `routeResolver.js`, `conditions.js`, `taskLifecycle.js`, `transitions.js`, `reference.js`, `deadlines.js`, `displayState.js`, `fieldValidation.js`); `backend/src/services/auditService.js` (`AUD-YYYY-NNNNNN`) & `historyService.js`; `modules/forms/*` and `modules/lookups/*` (`office-types`, `roles`, `colleges`); frontend `/student/request` (Choose a form, `M-07`); comprehensive engine unit & integration tests.
- **Out of scope:** Student draft/submit UI & `/requests*` endpoints (Phase 5), office queue/approval endpoints & PDF/QR (Phase 6), Lost ID payment engine module (Phase 7), `/lookups/return-options` (Phase 6).

## 4. Task checklist (build order)
- [ ] Implement `backend/src/db/tx.js` (`withTransaction` with retry on MySQL deadlock `ER_LOCK_DEADLOCK`).
- [ ] Implement `backend/src/services/auditService.js` (append-only `audit_log` with `AUD-YYYY-NNNNNN` ref and `actor_title` snapshot, FR-120) and `historyService.js` (`request_history`, `task_escalation`).
- [ ] Implement `backend/src/engine/transitions.js` (loads `workflow_transition`, refuses illegal moves), `conditions.js` (evaluates `STUDENT_FLAG` e.g. `is_foreign`, FR-053), and `routeResolver.js` (resolves `cross_college_scope` by form + campus before college/department office, DC-12, DC-13).
- [ ] Implement `reference.js` (atomic `YYYY-TT-NNNNNN` counter in `reference_counter`), `deadlines.js` (`reminder_due_at`, `overdue_due_at`, `return_limit_date` from `configService` + `form_type.return_limit_days`), `displayState.js` (derives `OVERDUE`, `RESUBMITTED`, `RouteDotState`), and `fieldValidation.js` (validates `field_data` against `form_field_definition` incl. `required_when`).
- [ ] Implement `taskLifecycle.js` and `engine/index.js` (`createDraft` enforcing BR-052 own college & modality + one-open-per-type, `submit`, `approve`, `returnTask`, `resubmit` resuming at returning office BR-032, `cancel`). Verify zero Express imports in `engine/` and `services/`.
- [ ] Implement `modules/forms/*` (`listForms`, `suggestForm`, `getFormDefinition`) and `modules/lookups/*` (`listOfficeTypes`, `listRoles`, `listCollegeLookup`).
- [ ] Build frontend `ChooseFormPage` (`/student/request`, `M-07`) wired to `listForms`.
- [ ] Write unit + integration tests (`T-WF-01` to `T-WF-07`, `T-AUD-01`).

## 5. Tables and endpoints touched
- **Tables:** `form_type`, `workflow_definition`, `workflow_stage`, `workflow_transition`, `cross_college_scope`, `form_field_definition`, `document_requirement`, `payment_type`, `reference_counter`, `clearance_request`, `request_version`, `clearance_task`, `approval_decision`, `request_history`, `task_escalation`, `audit_log`, `office_type`, `office`, `role`, `college`.
- **Endpoints (`04_openapi.yaml`):** `GET /forms` (`listForms`), `GET /forms/suggest` (`suggestForm`), `GET /forms/{typeCode}` (`getFormDefinition`), `GET /lookups/office-types` (`listOfficeTypes`), `GET /lookups/roles` (`listRoles`), `GET /lookups/colleges` (`listCollegeLookup`).

## 6. Screens
- **UI IDs:** `UI-01` Student Portal (form chooser).
- **PNGs:** `M-07_request_tab_choose_form.png`.

## 7. Acceptance checks
1. `GET /forms/UNDERGRADUATE` for a non-foreign CNCS student resolves CNCS Department, Student Services, CNCS College Library, Financial Services (`applies: false, state: NOT_APPLICABLE`), Registrar; for a foreign student, Financial Services has `applies: true`; for a 6 Kilo (`CSS`) student, Library resolves to Kennedy Library.
2. `GET /forms/GRADUATE` and `GET /forms/LOST_ID` resolve Library to Kennedy Library (`isCrossCollege: true`) for CNCS students while keeping owning college `CNCS` (BR-024).
3. Engine tests prove: BR-052 blocks mismatched modality/college; BR-028 blocks skipping pending stages; BR-032 returns resubmissions to the returning office with `round_no + 1`; BR-014 pins in-flight requests to their starting workflow version; `reference.js` generates sequential collision-free `YYYY-TT-NNNNNN` under concurrent submits.
4. Static check confirms no file in `backend/src/engine/` or `backend/src/services/` imports `express`.
5. `npm run lint` and `npm test` pass.

## 8. Drop-order position
- **Never dropped** (core engine inside Cut Line, Phases 1–6).

## 9. Commit message
`phase 04 done`
