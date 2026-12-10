# 00_OVERVIEW: AAU Configurable Student Clearance System

Attach this file to every build chat. Where any other file or any design PNG disagrees with this file, `04_openapi.yaml` or `03_DATABASE_SCHEMA.sql`, those win in that order. All PNGs are visual guidance only; the register in `07_DESIGN_TOKENS_AND_COMPONENTS.md` explains every place where the build differs from a PNG.

## 1. Goal and scope

A digital clearance system for Addis Ababa University (Industrial Project I, final submission 25 Jan 2027). Students submit clearance requests. Each office on the request's route approves or returns its own task, in order. The last office is always the Registrar Office. A PDF Completion Record with a QR code and hash is issued when the Registrar approves.

**Pilot: all four clearance types on ONE generic workflow engine.** Each type is configuration (steps, offices, payments, form fields, deadlines), never separate code.

| Code | Type | Offices on the route (seed configuration) |
|---|---|---|
| UNDERGRADUATE (UG) | Undergraduate clearance / withdrawal, FORM CWR/01/2015 | Department, Student Services, Library, Financial Services (foreign students only), Registrar |
| EVENING (EV) | Evening students' clearance / withdrawal, form number CWR/14/07 (to confirm) | Faculty Advisor, Library, Registrar |
| GRADUATE (GR) | Graduate / postgraduate clearance, no printed form number | Faculty Advisor, Associate Dean, Kennedy Library, Bookstore, Property and Stores, Student Business Affairs, Financial Information Center, Registrar |
| LOST_ID (LI) | Replacement of lost student ID, no printed form number | Student Services, Kennedy Library, Student Business Affairs, Campus Police, Registrar. Payment 1 (WOREDA_POLICE) is verified by Campus Police; Payment 2 (ID_REPLACEMENT) by the Registrar Office |

**Post-pilot (short spec only, in `10_POST_PILOT_SPEC.md`):** Amharic and Afaan Oromoo, central archive and records transfer, handover log, advanced reports, integrations screen, permission-matrix editor, platform monitoring, PDF template settings, substitutes, Kennedy staff-and-queue screen, exports. Not in scope at all: staff clearance, inter-campus transfer, live ISIMS, native mobile app, payment gateway.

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
```

Sign-in is Google only. The API verifies the Google ID token and the `@aau.edu.et` domain, matches the email to an imported or invited user, then issues the session. Two-step verification is enforced by the university's Google accounts, not built here. The session ends after 30 minutes of inactivity. **Dev login** (pick a seeded user) works only when `DEV_LOGIN_ENABLED=true` AND `NODE_ENV` is not `production`. It defaults to `false` everywhere, and `.env.example` sets it to `true` for local development only. The setup steps are in `05_PROJECT_STRUCTURE.md`.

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

## 4. Rules every later AI must follow

1. **One phase at a time.** Implement only the phase file you were given. Do not rename or restructure anything outside it. If the contract (`04_openapi.yaml`, `03_DATABASE_SCHEMA.sql`) lacks something you need, stop and ask.
2. **Nothing business-specific is hard-coded.** Types, routes, offices, form fields, form numbers, fees, account numbers, deadlines, reminder times, display names and upload limits come from the database. Only the status values in section 3 live in code.
3. **The server enforces everything.** Every endpoint checks role, college, office and form scope. Hidden buttons are not security.
4. **Supervisors never decide.** No approve or return endpoint accepts `ROLE_COLLEGE_ADMIN` or `ROLE_SYSTEM_ADMIN` (BR-007, FR-017).
5. **History is append-only.** Decisions, request history and the audit log have no update or delete endpoint (BR-067, BR-068, FR-112).
6. **Reasons are mandatory** for return, deactivate, and returned payment evidence. Return and resubmit go back to the same office (BR-032).
7. **A request completes when the Registrar approves** (BR-053). "Mark as filed" is an optional College Admin flag and never changes the status.
8. **Student and staff data come from imports.** Names, IDs, emails, college, program, department, modality, level, foreign flag, graduation date and optional photo are never typed into screens or code. Read students only through `getStudent(studentId)`.
9. **UI text goes through i18n keys** (`en.json` only in the pilot). Pills are text-only. Status colours: green approved, amber pending, red returned or overdue, grey not started or not applicable.
10. **Build to the manual.** Tokens only, responsive from 360 px, WCAG 2.2 AA, 44 px mobile touch targets, loading, empty and error states on every list.
11. **Fake data only.** Seed dates are relative to the run date (`08_SEED_DATA_AND_DEMO_SCRIPT.md`). No secrets in code; use `.env`.
12. **Commit once per finished phase** (`phase NN done`), update `PROGRESS.md`, and run the phase's acceptance checks first.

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
  07_DESIGN_TOKENS_AND_COMPONENTS.md  tokens, components, Corrections Register (DC-01 to DC-25)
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
| 10 | System Admin | 21 Jan |
| 11 | Hardening: scheduler, accessibility, security, tests, demo (never dropped) | 24 Jan |

**If time runs short, drop in this order:** (1) announcement publishing, display titles, extra college settings; (2) the workflow editor UI in phase 10 (keep read-only seeded configuration); (3) offices-and-staff create screens in phase 9 (seed them); (4) other College Admin extras; (5) only as a last resort, the Graduate form, then the Evening form.

## 6. Glossary

- **Workflow:** a versioned definition of a type's ordered stages. Requests keep the version they started with.
- **Stage:** one step of a workflow (office type, responsible role, condition, mandatory flag, checklist, visible fields). The concrete office is resolved per request and stored on the task.
- **Task:** a stage instance for one request (status in section 3; `round_no` increases on each resubmission).
- **Office:** a unit of a college that approves tasks. The Registrar Office is a per-college office, not the College Administrator. Kennedy Library is the only cross-college office.
- **6 Kilo:** a college campus value. Colleges on this campus use Kennedy Library for the Undergraduate and Evening library step; other colleges use their own College Library Office.
- **Completion Record:** the PDF with QR code and SHA-256 hash, issued at COMPLETED. The QR opens the public verify page.
- **Gate display:** a phone-sized status page the Lost ID student shows to a gate guard. It changes no status; guards have no account (BR-005).
- **Display title:** a changeable label for a role or office. Permissions follow stable role ids only (BR-004).

## 7. Open items (full list in PROGRESS.md)

Verify the campus list with the registrar (seed: CSS and Law are on 6 Kilo); Evening form number CWR/14/07, and the missing Graduate and Lost ID form numbers (to confirm); Lost ID fee, police fee (about 300 ETB) and bank account (to confirm; seed samples only); handover period of 14 days (to confirm; handover is post-pilot); BR-013 wording contradicts itself (assumed custodian: the 6 Kilo College Administrator); substitute practice (FR-035, post-pilot); official AAU logo file (the seal is a redraw); confirm that the university enforces Google 2-step verification; items of Table 2.10 of the proposal.
