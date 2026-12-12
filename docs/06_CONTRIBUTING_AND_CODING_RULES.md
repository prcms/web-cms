# 06_CONTRIBUTING_AND_CODING_RULES: workflow, architecture rules, and standards

Read with `00_OVERVIEW.md` and `05_PROJECT_STRUCTURE.md`. Every contributor and AI build chat follows these rules.

## 1. Contract precedence and phase discipline
1. **Precedence:** Where any document or design PNG disagrees, `04_openapi.yaml` wins, then `03_DATABASE_SCHEMA.sql`, then `00_OVERVIEW.md` (report requirements/business rules are the source for policy; `03`/`04` are the source for implementation detail).
2. **One phase at a time:** Implement only the paths and endpoints listed in the active phase file (`docs/phases/phase-NN-*.md`). Do not refactor or rename outside scope. If a contract gap blocks a phase, stop, record it in `docs/PROGRESS.md` under *Contract gaps and questions*, and ask.
3. **Commit cadence:** Run the phase's acceptance checks, `npm run lint`, and `npm test`, update `docs/PROGRESS.md`, then make one commit per finished phase with message `phase NN done` (e.g., `phase 01 done`). Keep `main` green.
4. **No secrets, no real data:** Never commit `.env`, API keys (`GEMINI_API_KEY`, `SESSION_JWT_SECRET`, DB passwords, OAuth secrets), or real AAU student records (BR-070). Use `.env.example` placeholders and synthetic data only.

## 2. Stack and language rules
- **Frontend:** React 18 + Vite (**JavaScript**, no TypeScript), React Router, TanStack Query, React Hook Form + Zod, Tailwind CSS (tokens only, no ad-hoc hex colours), `react-i18next` (`en.json` only in pilot), Lucide icons, self-hosted fonts (`@fontsource/inter`, `@fontsource/noto-sans-ethiopic`).
- **Backend:** Node.js 20 LTS + Express (**JavaScript**, ESM or consistent module style chosen in Phase 1), `mysql2/promise` (parameterised SQL only, `time_zone = '+00:00'`), Zod validation, `jsonwebtoken` httpOnly cookie, `helmet`, `cors` (restricted to `APP_BASE_URL`), `google-auth-library`, `multer`, `pdfkit`, `qrcode`, `nodemailer`, `@google/genai`.
- **Database:** MySQL 8.0.16+. `docs/03_DATABASE_SCHEMA.sql` is the single source of truth; never duplicate DDL inside `backend/`.

## 3. Backend architecture rules
1. **Layer separation (`05_PROJECT_STRUCTURE.md` §2.1):**
   - `routes.js`: path declarations, auth/role/scope/CSRF/validation middleware, controller binding only.
   - `controller.js`: parses validated input, calls one `service.js` function, formats the OpenAPI response envelope.
   - `service.js`: business rules, transactions (`withTransaction`), calls `engine/` and `repo.js`.
   - `repo.js`: parameterised SQL only; zero string interpolation of values or identifiers.
   - `engine/` and `services/`: pure domain/adapter modules — **never import Express** (`req`, `res`).
2. **Vocabulary and configuration:**
   - Only `backend/src/config/constants.js` defines status, role, payment, and scope strings (`00_OVERVIEW.md` §3).
   - Never hard-code business data (office names, routes, fees, accounts, deadlines, reminders, upload limits, AI limits); always read via `configService.get(...)` or DB tables.
   - Read student data only through `studentRecord.getStudent(studentId)`.
3. **Security & audit:**
   - Enforce `x-roles`, scope (own request / own college / own office), and student own-college/modality eligibility (BR-052) on the server. Out-of-scope records return `404 NOT_FOUND`.
   - Require `X-Requested-With: aau-clearance` on all mutating routes (`403 CSRF_REJECTED`).
   - Never log personal data (names, student numbers, emails, receipts, transaction IDs, tokens, chat message text) in application logs (NFR-012.5).
   - Never expose `UPDATE` or `DELETE` endpoints for append-only tables (`audit_log`, `approval_decision`, `request_history`, `task_escalation`, `payment_verification`, `record_view_log`, `chat_message`, `chat_usage_log`).
4. **AI Clearance Assistant isolation (BR-072 to BR-077):**
   - Call Gemini only from `backend/src/services/geminiService.js` using `@google/genai` (Interactions API + File Search). Never expose `GEMINI_API_KEY` to the browser.
   - Send **only the question text** to Gemini. Never send student/clearance records or upload them to File Search. Status questions return `STATUS_REDIRECT` pointing to `/student/requests` without querying clearance tables.
   - Handle HTTP 429/503 with exponential backoff and return `503 AI_UNAVAILABLE`; AI failures must never affect core clearance endpoints (NFR-012.2).

## 4. Frontend coding rules
1. **No raw UI strings:** Every label, heading, button, error, and status text goes through `en.json` i18n keys (`feature.screen.element`).
2. **Design tokens and accessibility (WCAG 2.2 AA, NFR-002):**
   - Use Tailwind theme tokens mapped from `tokens.css`; never invent colours or font sizes.
   - Responsive from `360 px` with zero horizontal overflow; mobile touch targets ≥ `44 × 44 px`.
   - Status is never shown by colour alone: always include text label (and icon where specified).
   - Every list/table has explicit loading (skeleton), empty, and error states.
   - Every form shows inline field errors from API `error.details`, focuses the first invalid field, and disables submit while pending.
3. **Role branching:** Branch only on `roleCode` and `officeTypeCode`, never on configurable display titles (BR-004). Never render Approve or Return controls for `ROLE_COLLEGE_ADMIN` or `ROLE_SYSTEM_ADMIN` (BR-007, FR-017).

## 5. Formatting, linting, and code review
- **ESLint + Prettier:** Enforced in both workspaces (`npm run lint`). Zero errors allowed before commit.
- **Naming:** `camelCase` for JS variables/functions and JSON fields; `PascalCase` for React components; `snake_case` for SQL tables/columns and `form_field_definition.field_key`.
- **Dates & time:** Store/transmit ISO 8601 UTC; render in `Africa/Addis_Ababa` as `8 Dec 2026, 14:20` via `frontend/src/features/shared/formatters.js`.
- **Tests:** Every phase adds unit/integration tests covering happy paths, validation errors, and role/scope refusals (see `09_TEST_PLAN.md`).
