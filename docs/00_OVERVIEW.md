# 00_OVERVIEW: AAU Configurable Student Clearance System

Attach this file to every build chat. Where any other file or any design PNG disagrees with this file, `04_openapi.yaml` or `03_DATABASE_SCHEMA.sql`, those win in that order. All PNGs are visual guidance only; the register in `07_DESIGN_TOKENS_AND_COMPONENTS.md` explains every place where the build differs from a PNG.

## 1. Goal and scope

A digital clearance system for Addis Ababa University (Industrial Project I, final submission 25 Jan 2027). Students submit clearance requests. Each office on the request's route approves or returns its own task, in order. The last office is always the Registrar Office. A PDF Completion Record with a QR code and hash is issued when the Registrar approves.

**Pilot: all four clearance types on ONE generic workflow engine.** Each type is configuration (steps, offices, payments, form fields, deadlines), never separate code.

| Code | Type | Offices on the route (seed configuration) |
|---|---|---|
| UNDERGRADUATE (UG) | Undergraduate clearance / withdrawal, FORM CWR/01/2015 | Department, Student Services, Library, Financial Services (foreign students only; sponsorship status set by admin, FR-053), Registrar |
| EVENING (EV) | Evening students' clearance / withdrawal, form number CWR/14/07 (to confirm; form codes configurable) | Faculty Advisor, Library, Registrar |
| GRADUATE (GR) | Graduate / postgraduate clearance, no printed form number | Faculty Advisor, Associate Dean, Kennedy Library, Bookstore, Property and Stores, Student Business Affairs, Financial Information Center, Registrar |
| LOST_ID (LI) | Replacement of lost student ID, no printed form number | Student Services, Kennedy Library, Student Business Affairs, Campus Police, Registrar (Bookstore Keeper and Sports Master no longer exist and are excluded, BR-017). Payment 1 (`WOREDA_POLICE`, 300 ETB cash, configurable) is verified by Campus Police; Payment 2 (`ID_REPLACEMENT`, 200 ETB digital, configurable) by the Registrar Office; no payment gateway (BR-047) |

**AI Clearance Assistant (pilot, droppable first; FR-126 to FR-135, BR-072 to BR-077, NFR-012, NFR-013, UC-50 to UC-52):** Informational-only assistant for signed-in students (UI-10 panel in the Student Portal, English only in the pilot) plus System Admin AI Knowledge Management (UI-02). Never approves, returns, or modifies requests or decides eligibility. Calls the Google Gemini API only through the Express back end via `@google/genai` (Interactions API, `GEMINI_MODEL`, Gemini File Search); no separate vector DB, no MySQL access from Gemini, and no student or clearance records sent to Gemini or uploaded to File Search.

**Post-pilot (short spec only, in `10_POST_PILOT_SPEC.md`):** Amharic and Afaan Oromoo, central archive and records transfer (graduating undergraduate handover to 6 Kilo within 2 weeks, configurable, BR-055; transfer returns require mandatory reason plus complaint field, BR-071), handover log, advanced reports, integrations screen, permission-matrix editor, platform monitoring, PDF template settings, substitute approvers (assigned by an administrator where an office has several officers, FR-035), Kennedy staff-and-queue screen, exports. Not in scope at all: staff clearance, inter-campus transfer, live ISIMS, native mobile app, payment gateway, certificate-based PDF signatures in v1 (BR-063).

## 2. Stack and architecture

React 18 + Vite (JavaScript), React Router, Tailwind (tokens from the frontend manual in `tailwind.config.js`); Node.js 20 + Express (REST, JSON); MySQL 8; JWT session in an httpOnly cookie. **No MongoDB, no TypeScript, no passwords.**

```mermaid
flowchart LR
  B[Browser SPA<br/>React + Vite] -->|REST /api/v1| A[Express API]
  A --> E[Workflow engine]
  A --> DB[(MySQL)]
  A --> N[Notification service<br/>in-app + email adapter]
  A --> F[File storage adapter<br/>local disk]
  A --> P[PDF + QR service]
  A --> R[Student record adapter<br/>getStudent from imported table]
  S[Scheduler<br/>reminders and overdue] --> E
  G[Google sign-in] -.ID token.-> A
  A -.question text / official docs only.-> AI[Google Gemini API<br/>Interactions + File Search]
```

Sign-in is Google only. The API verifies the Google ID token and the `@aau.edu.et` domain, matches the email to an imported or invited user, then issues the session. Two-step verification is enforced by the university's Google accounts, not built here. The session ends after 30 minutes of inactivity. **Dev login** (pick a seeded user) works only when `DEV_LOGIN_ENABLED=true` AND `NODE_ENV` is not `production`. It defaults to `false` everywhere, and `.env.example` sets it to `true` for local development only. The AI Clearance Assistant calls the Google Gemini API from Express only (`@google/genai`, env vars `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FILE_SEARCH_STORE`); the pilot uses free-tier hosting with synthetic data and public documents only (university server storage to confirm). The setup steps are in `05_PROJECT_STRUCTURE.md`.

## 3. Canonical vocabulary (must match in every file)

| Item | Values |
|---|---|
| Request status | `DRAFT`, `IN_REVIEW`, `RETURNED`, `COMPLETED`, `CANCELLED` |
| Task status (stored) | `WAITING`, `PENDING`, `APPROVED`, `RETURNED`, `SKIPPED`, `CANCELLED`. "Overdue" and "Resubmitted" are display states derived from `overdue_at` and `round_no`; they are never stored. |
| Payment codes | `WOREDA_POLICE`, `ID_REPLACEMENT`; payment status `AWAITING_EVIDENCE`, `SUBMITTED`, `VERIFIED`, `RETURNED`; verification result `VERIFIED`, `RETURNED` |
| Scope types | `GLOBAL`, `COLLEGE`, `OFFICE`, `CROSS_COLLEGE` (designated cross-college office; only Kennedy Library in the pilot) |
| College record state | `NEW`, `FILED` (pilot); `READY_FOR_TRANSFER`, `TRANSFER_PENDING`, `TRANSFERRED` (post-pilot) |
| Role ids | `ROLE_STUDENT`, `ROLE_DEPARTMENT_OFFICER`, `ROLE_FACULTY_ADVISOR`, `ROLE_ASSOCIATE_DEAN`, `ROLE_LIBRARY_OFFICER` (college library and Kennedy Library), `ROLE_STUDENT_SERVICES_OFFICER`, `ROLE_STUDENT_BUSINESS_AFFAIRS_OFFICER`, `ROLE_FINANCE_OFFICER` (Financial Services and Financial Information Center), `ROLE_BOOKSTORE_OFFICER`, `ROLE_PROPERTY_OFFICER`, `ROLE_CAMPUS_POLICE_OFFICER`, `ROLE_REGISTRAR_OFFICER`, `ROLE_COLLEGE_ADMIN`, `ROLE_SYSTEM_ADMIN`; post-pilot: `ROLE_KENNEDY_LIBRARY_ADMIN`, `ROLE_CENTRAL_RECORDS` |
| Approving roles | Every `*_OFFICER`, `ROLE_FACULTY_ADVISOR`, `ROLE_ASSOCIATE_DEAN`. `ROLE_COLLEGE_ADMIN`, `ROLE_SYSTEM_ADMIN` and `ROLE_STUDENT` can never approve or return (BR-007, FR-017). |
| Identifiers | Request `YYYY-TT-NNNNNN` (TT = UG, EV, GR, LI; one sequence per type per year, assigned at submit, so drafts have none); audit `AUD-YYYY-NNNNNN`; transfer `TR-YYYY-NNNNNN` |
| API | Base `/api/v1`; integer ids; errors `{ "error": { "code", "message", "details": [] } }`; timestamps ISO 8601 UTC, shown in Africa/Addis_Ababa as `8 Dec 2026, 14:20`; Gregorian only (E.C. label is a setting, FR-012) |
| Study levels | `UNDERGRADUATE`, `GRADUATE`; modalities `REGULAR`, `EVENING` |
| Student sponsorship | `GOVERNMENT_SPONSORED`, `SELF_SPONSORED`, `FOREIGN` (set by admin; drives Financial Services step, FR-053; `is_foreign` boolean kept in sync) |
| Knowledge doc status | Approval: `PENDING`, `APPROVED`, `REJECTED`; Indexing: `UPLOADED`, `PROCESSING`, `INDEXED`, `FAILED` (plus `ARCHIVED` for retired versions; FR-133, FR-134) |
| UI identifiers | Report Table 3.1: `UI-01` Student Portal, `UI-02` System Admin (incl. AI Knowledge Management), `UI-03` College Admin, `UI-04` Office Management, `UI-05` Operational Officer, `UI-06` Registrar Office, `UI-07` Kennedy Library, `UI-08` Central Records Archive, `UI-09` Public QR Verification, `UI-10` AI Clearance Assistant panel |

## 4. Rules every later AI must follow

1. **One phase at a time.** Implement only the phase file you were given. Do not rename or restructure anything outside it. If the contract (`04_openapi.yaml`, `03_DATABASE_SCHEMA.sql`) lacks something you need, stop and ask.
2. **Nothing business-specific is hard-coded.** Types, form codes, routes, offices, office names, form fields, fees, account numbers, deadlines, reminder times, display names, upload limits, and AI usage/retention limits come from the database. Only the status values in section 3 live in code.
3. **The server enforces everything.** Every endpoint checks role, college, office, form scope, and student own-college/modality eligibility (BR-052). Hidden buttons are not security.
4. **Supervisors never decide.** No approve or return endpoint accepts `ROLE_COLLEGE_ADMIN` or `ROLE_SYSTEM_ADMIN` (BR-007, FR-017). College Admin receives, records, and tracks requests; student status changes (drop, withdrawal, graduation, leaving) are managed by College Admin and reported to System Admin, who applies them.
5. **History is append-only.** Decisions, request history and the audit log have no update or delete endpoint (BR-067, BR-068, FR-112).
6. **Reasons are mandatory** for return, deactivate, returned payment evidence, and returned transfers (BR-029, BR-071). Return and resubmit go back to the same office (BR-032).
7. **A request completes when every office on the route, ending with the Registrar Office, has approved** (BR-053). The College Admin then records completion ("Mark as filed" is an optional flag and never changes the status). The Completion PDF carries a system-generated code and QR; no certificate-based electronic signatures in v1 (BR-063).
8. **Student and staff data come from imports.** Names, IDs, emails, college, program, department, modality, level, sponsorship/foreign status, graduation date and optional photo are never typed into screens or code. Read students only through `getStudent(studentId)`.
9. **UI text goes through i18n keys** (`en.json` only in the pilot). Pills are text-only. Status colours: green approved, amber pending, red returned or overdue, grey not started or not applicable.
10. **Build to the manual.** Tokens only, responsive from 360 px, WCAG 2.2 AA, 44 px mobile touch targets, loading, empty and error states on every list.
11. **Fake data only.** Seed dates are relative to the run date (`08_SEED_DATA_AND_DEMO_SCRIPT.md`). No secrets in code; use `.env`.
12. **AI Assistant is strictly informational and isolated** (BR-072 to BR-077). Express only; only question text goes to Gemini; never send student/clearance records to Gemini or File Search; status questions redirect to the Student Portal status page; only approved and indexed documents are used.
13. **Commit once per finished phase** (`phase NN done`), update `PROGRESS.md`, and run the phase's acceptance checks first.

## 5. Document map

```
docs/
  00_OVERVIEW.md                      this file
  01_JOURNEY_MAP.md                   journeys, state diagram
  02_ROLES_AND_ROUTES.md              roles, URLs, PNG mapping
  03_DATABASE_SCHEMA.sql              MySQL schema
  04_openapi.yaml                     the API contract (most important)
  05_PROJECT_STRUCTURE.md             folder tree, setup, env vars
  06_CONTRIBUTING_AND_CODING_RULES.md
  07_DESIGN_TOKENS_AND_COMPONENTS.md  tokens, components, Corrections Register (DC-01 to DC-36)
  08_SEED_DATA_AND_DEMO_SCRIPT.md     one demo scenario, 10-minute script
  09_TEST_PLAN.md
  10_POST_PILOT_SPEC.md               short specs of post-pilot items
  PROGRESS.md                         status, decisions, bugs, open items, next step
  phases/
    phase-01-skeleton.md
    phase-02-auth-and-guards.md
    phase-03-design-system-and-shell.md
    phase-04-workflow-engine.md
    phase-05-student-undergraduate.md
    phase-06-office-queue-registrar-completion.md
    phase-07-lost-id.md
    phase-08-evening-and-graduate.md
    phase-09-college-admin.md
    phase-10-system-admin.md
    phase-11-hardening.md
```

| Phase | Goal | Target |
|---|---|---|
| 1 | Skeleton, schema, seed scenario, dev login | 15 Dec 2026 |
| 2 | Google sign-in, sessions, role and scope guards | 19 Dec |
| 3 | Design system, app shell, shared states, 360 px layout (phases 1 to 3 are ready for Progress Report 2, 21 to 25 Dec) | 23 Dec |
| 4 | Workflow engine | 29 Dec |
| 5 | Student side, Undergraduate (engine proof) | 2 Jan 2027 |
| 6 | Office queue, review, Registrar completion, PDF and QR, public verify page, notifications | 7 Jan |
| **CUT LINE** | **Phases 1 to 6 are the minimum working end-to-end demo** | 7 Jan |
| 7 | Lost ID | 11 Jan |
| 8 | Evening and Graduate (configuration and form screens) | 14 Jan |
| 9 | College Admin | 18 Jan |
| 10 | System Admin (incl. AI Knowledge Management, UI-02, UC-52) | 21 Jan |
| 11 | Hardening: scheduler, accessibility, security, tests, demo (never dropped); AI Clearance Assistant panel, limits and tests (UI-10, UC-50, UC-51; droppable first) | 24 Jan |

**If time runs short, drop in this order:** (1) the entire AI Clearance Assistant track (UI-10 panel, limits/tests in phase 11, and AI Knowledge Management in phase 10); (2) announcement publishing, display titles, extra college settings; (3) the workflow editor UI in phase 10 (keep read-only seeded configuration); (4) offices-and-staff create screens in phase 9 (seed them); (5) other College Admin extras; (6) only as a last resort, the Graduate form, then the Evening form.

## 6. Glossary

- **Workflow:** a versioned definition of a type's ordered stages. Requests keep the version they started with.
- **Stage:** one step of a workflow (office type, responsible role, condition, mandatory flag, checklist, visible fields). The concrete office is resolved per request and stored on the task.
- **Task:** a stage instance for one request (status in section 3; `round_no` increases on each resubmission).
- **Office:** a unit of a college that approves tasks. The Registrar Office is a per-college office, not the College Administrator. Kennedy Library is the only cross-college office.
- **6 Kilo:** a college campus value. Colleges on this campus use Kennedy Library for the Undergraduate and Evening library step; other colleges use their own College Library Office.
- **Completion Record:** the PDF with QR code and SHA-256 hash, issued at COMPLETED. The QR opens the public verify page.
- **Gate display:** a phone-sized status page the Lost ID student shows to a gate guard together with the physical police receipt. It changes no status; guards have no account (BR-005, FR-082). Campus Police is an approving office on the Lost ID route, not a gate guard.
- **Display title:** a changeable label for a role or office. Permissions follow stable role ids only (BR-004).

## 7. Open items (Section 2.3 of the final report; full list in PROGRESS.md)

Still unconfirmed `(to confirm)`: Evening form number `CWR/14/07` (last characters uncertain; form codes are configurable by System Admin); the 6 Kilo campus list (seed: CSS and Law are on 6 Kilo); the bank account for the Lost ID replacement fee (fee amounts are configurable: Woreda Police 300 ETB cash, Registrar ID replacement 200 ETB digital, BR-047); official AAU logo file (the seal is a redraw); university enforcement of Google 2-step verification; university server storage (pilot uses host providers); AI conversation retention period and per-student usage-limit values (configurable by System Admin, BR-076); AAU written approval before any real student data or external AI processing of real data (BR-070, NFR-013.4).

Answered in the final report (removed from open items): Bookstore Keeper and Sports Master no longer exist and are excluded from Lost ID (BR-017); BR-013 central records custodian is the 6 Kilo College Administrator (no separate office/role); graduating undergraduate handover period is 2 weeks, configurable (BR-055); substitute approver is assigned by an administrator where an office has several officers (FR-035, post-pilot); completion PDF uses system-generated code and QR with no certificate-based electronic signatures in v1 (BR-063).
