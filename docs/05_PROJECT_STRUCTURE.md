# 05_PROJECT_STRUCTURE: folders, setup, environment, configuration keys

Read with `00_OVERVIEW.md`. Where this file and `04_openapi.yaml` or `03_DATABASE_SCHEMA.sql` disagree, those two win. Each tree line ends with `[P#]`, the phase that first creates it. A phase file may only create or edit the paths it lists (`06_CONTRIBUTING_AND_CODING_RULES.md`).

## 1. Repository layout

```
aau-clearance/
  docs/                  all documentation (this document set); the build never edits it except PROGRESS.md [P1]
  backend/               Node.js + Express API, workflow engine, scheduler, seed [P1]
  frontend/              React + Vite single-page app [P1]
  scripts/               root helper scripts used by npm run setup / db:reset / seed [P1]
  docker-compose.yml     optional: MySQL only (section 6) [P1]
  package.json           npm workspaces (backend, frontend) and root scripts [P1]
  .gitignore             ignores .env, node_modules, storage/, dist/, coverage/ [P1]
  README.md              three lines: what it is, link to docs/05 setup, link to docs/PROGRESS.md [P1]
```

Single source of truth for the database: **`docs/03_DATABASE_SCHEMA.sql` is executed directly** by `scripts/setup.js`. It is never copied into `backend/`.

## 2. Backend tree

```
backend/
  package.json                      scripts: dev, start, test, lint, seed, db:setup [P1]
  .env.example                      development values (section 4) [P1]
  .env.production.example           production values, DEV_LOGIN_ENABLED=false (section 4) [P1]
  vitest.config.js                  test runner config, uses DB_NAME_TEST [P1]
  eslint.config.js                  lint rules from 06 [P1]
  storage/                          runtime files, git-ignored [P1]
    uploads/                        receipts, supporting documents, staff photos, student photos [P5]
    pdfs/                           Completion Record PDFs [P6]
    imports/                        uploaded import CSVs [P10]
  src/
    server.js                       starts HTTP server and scheduler, fails fast on unsafe env (section 4.3) [P1]
    app.js                          builds the Express app: middleware order, routers, error handler [P1]
    config/                         configuration read once at start-up
      env.js                        reads and validates environment variables with zod [P1]
      constants.js                  the status and role vocabularies of 00_OVERVIEW section 3, nothing else [P1]
      logger.js                     structured logger (no personal data in logs) [P1]
    db/                             database access plumbing
      pool.js                       mysql2/promise pool, sets time_zone '+00:00' per connection [P1]
      tx.js                         withTransaction(fn) helper with retry on deadlock [P4]
      runSqlFile.js                 DELIMITER-aware SQL file runner; substitutes the database name token [P1]
    middleware/                     cross-cutting Express middleware
      session.js                    reads aau_session cookie, loads user and assignments, slides expiry [P2]
      requireRole.js                requireRole(...roleCodesOrAliases) from x-roles in 04 [P2]
      scope.js                      loaders that enforce own request / own college / own office [P2]
      csrf.js                       requires X-Requested-With: aau-clearance on non-GET [P2]
      rateLimit.js                  limiter for /auth and /public routes [P2]
      upload.js                     multer config, size and MIME checks from settings [P5]
      validate.js                   zod request validation, maps errors to VALIDATION_FAILED [P1]
      errorHandler.js               AppError to the error envelope of 04 [P1]
    modules/                        one folder per API path group; each has routes.js, controller.js, service.js, repo.js, schemas.js
      health/                       GET /health [P1]
      auth/                         /auth/* (google, dev-login, logout, me) [P1 dev-login, P2 rest]
      me/                           /me/profile, /me/photo [P2, photo P6]
      notifications/                /notifications* [P6]
      announcements/                /announcements* (read side) [P6]
      lookups/                      /lookups/* [P4, return-options P6]
      forms/                        /forms* (catalog, suggestion, definition with resolved route) [P4]
      student/                      /student/dashboard [P5]
      requests/                     /requests* drafts, documents, submit, cancel, resubmit, history, completion [P5, completion P6, payments and gate P7]
      files/                        /files/{id} with access rules and view log [P5]
      public/                       /public/verify/{qrToken} [P6]
      office/                       /office/* queue, review, decisions, payment verification, records, access log [P6, payments P7]
      college/                      /college/* [P9]
      manage-announcements/         /manage/announcements* [P9]
      admin/                        /admin/* [P10]
      ai/                           /admin/knowledge-documents*, /admin/ai-usage [P10]; /ai/* [P11]
      dev/                          /dev/jobs/run, registered only in development (section 4.3) [P11]
    engine/                         the generic workflow engine; no Express, no req/res
      index.js                      public API: createDraft, submit, approve, returnTask, resubmit, cancel [P4]
      routeResolver.js              resolves the office of each stage (college, department, Kennedy campus rule) [P4]
      conditions.js                 evaluates stage conditions (is_foreign) [P4]
      taskLifecycle.js              activate, skip, approve, return, resume, complete tasks [P4]
      transitions.js                loads workflow_transition and refuses illegal changes [P4]
      reference.js                  atomic YYYY-TT-NNNNNN numbering from reference_counter [P4]
      deadlines.js                  computes reminder_due_at, overdue_due_at, return limit date [P4]
      displayState.js               derives OVERDUE and RESUBMITTED, maps task status to route dot state [P4]
      fieldValidation.js            validates draft values against form_field_definition [P4]
      nextStep.js                   builds the student "Next step" text from stage hints [P5]
      completion.js                 on last approval: set COMPLETED, create college_record, trigger PDF [P6]
      payments.js                   Lost ID payment records, evidence rules, verification rules [P7]
    services/                       reusable services used by modules and the engine
      configService.js              reads system_configuration (college/office-type value first, then platform) [P1]
      auditService.js               writes audit_log with AUD-YYYY-NNNNNN references [P4]
      historyService.js             writes request_history, task_escalation [P4]
      notificationService.js        creates IN_APP and EMAIL notification rows, queues sending [P6]
      emailAdapter.js               console or SMTP sending behind one function [P6]
      fileStorage.js                saves, reads, hashes files behind one interface [P5]
      studentRecord.js              getStudent(studentId): the only way code reads student data [P2]
      displayTitles.js              resolves role and office titles for a user's college and language [P2]
      googleVerifier.js             verifies Google ID tokens and the domain [P2]
      sessionService.js             issues and checks the JWT cookie [P2]
      pdfService.js                 builds the Completion Record PDF and hash [P6]
      qrService.js                  makes the QR image for the verify URL [P6]
      importService.js              parses and validates CSV imports, commits valid rows [P10]
      geminiService.js              @google/genai Interactions API + File Search adapter; retry/backoff on 429/503; never touches MySQL [P10, P11]
    jobs/                           scheduled work
      scheduler.js                  every SCHEDULER_INTERVAL_SECONDS runs the jobs below [P11]
      reminderJob.js                sends reminders, marks tasks overdue, notifies College Admin [P11]
      emailRetryJob.js              retries failed emails up to the configured limit [P11]
      announcementJob.js            publishes scheduled announcements [P11]
      aiIndexingJob.js              polls Gemini File Search indexing operations and updates indexing_status [P10]
      chatRetentionJob.js           purges chat conversations/messages older than chatbot.retention_days [P11]
    seed/                           demo data (one scenario, relative dates)
      run.js                        npm run seed entry point; wipes demo data and reloads [P1]
      scenario.js                   the single demo scenario of 08, dates computed from the run date [P1]
      referenceData.js              forms, workflows, fields, checklists, reasons, correct items [P1]
      organisation.js               colleges, campuses, departments, programs, offices [P1]
      people.js                     users, students, assignments [P1]
      requests.js                   requests in every state the demo needs [P1 skeleton, filled by P5 to P7]
    utils/
      errors.js                     AppError class and the error code list of 04 [P1]
      dates.js                      UTC storage, Africa/Addis_Ababa display, relative seed dates [P1]
      pagination.js                 page and pageSize parsing and result wrapper [P1]
      csv.js                        CSV parsing helpers [P10]
    templates/
      completionRecord.js           PDF layout of the Completion Record [P6]
      emails/                       one function per notification type returning subject and text [P6]
  tests/
    unit/                           engine, validators, date helpers [P4]
    integration/                    supertest against a real test database, per module [P2 onward]
    helpers/                        test database setup, login helper, fixtures from the seed scenario [P2]
```

### 2.1 Layer rules (backend)

1. `routes.js` only declares paths, middleware and the controller. 2. `controller.js` reads the request, calls one service function, shapes the response. 3. `service.js` holds the rules and calls the engine and repos. 4. `repo.js` holds all SQL (parameterised, never string-built). 5. `engine/` and `services/` never import Express. 6. Only `config/constants.js` defines status and role strings; everything else imports them.

### 2.2 Main dependencies (backend, pinned by the first phase that needs them)

| Package | Use |
|---|---|
| express, cookie-parser, cors, helmet | HTTP server, cookies, CORS to `APP_BASE_URL` only, security headers |
| mysql2 | MySQL driver (promise API) |
| zod | validation of env, params, bodies |
| jsonwebtoken | session cookie JWT |
| google-auth-library | verifies Google ID tokens |
| multer | multipart upload |
| csv-parse | CSV import |
| pdfkit, qrcode | Completion Record PDF and QR |
| nodemailer | SMTP adapter |
| @google/genai | Gemini Interactions API and File Search (backend only; AI Clearance Assistant, P10/P11) |
| vitest, supertest | tests |
| eslint, prettier | lint and format |

## 3. Frontend tree

```
frontend/
  package.json                      scripts: dev, build, preview, test, test:e2e, lint [P1]
  vite.config.js                    React plugin, proxy /api to http://localhost:4000 [P1]
  tailwind.config.js                design tokens from the manual mapped to Tailwind theme [P3]
  postcss.config.js                 tailwind and autoprefixer [P1]
  index.html                        root HTML, lang attribute set at runtime [P1]
  .env.example                      VITE_* variables (section 4) [P1]
  public/                           favicon and the seal placeholder (official logo replaces it) [P3]
  src/
    main.jsx                        mounts React, providers, MSW when VITE_USE_MOCKS=true [P1]
    App.jsx                         router provider, auth provider, query provider [P2]
    routes.jsx                      the route tree of 02_ROLES_AND_ROUTES.md with role-guarded groups [P2]
    api/                            everything that talks to the backend
      client.js                     fetch wrapper: base URL, credentials, X-Requested-With, error envelope parsing [P1]
      endpoints/                    one file per API path group, functions named after operationId in 04 [P2 onward]
      mocks/                        MSW handlers and fixtures built from the examples in 04 [P3 onward]
    auth/                           sign-in and session handling
      AuthContext.jsx               current user, assignments, sign-in and sign-out, session expiry timer [P2]
      RoleGuard.jsx                 route group guard by role code and scope; renders NoRolePage or forbidden [P2]
      SignInPage.jsx                landing page with Continue with Google and optional dev picker [P2]
      NoRolePage.jsx                "No role is assigned to this account" and access denied page [P2]
      SessionTimeoutDialog.jsx      "You were signed out" dialog with Sign in again [P2]
      DevLoginPicker.jsx            seeded-user picker, rendered only when the API reports it is enabled [P2]
    design-system/                  the visual language of 07
      tokens.css                    CSS variables from the manual section 13.2 [P3]
      components/                   Button, StatusPill, Field, Select, Textarea, Checkbox, Radio, Toggle, Banner, Card, KpiTile, Tabs, FilterChips, SearchInput, DataTable, Pagination, Avatar, RouteDots, Timeline, Bar, Dialog, Popover, Toast, FileUpload, EmptyState, ErrorState, Skeleton, FormStepper [P3]
      icons.js                      the Lucide icon mapping of the manual section 9 [P3]
    app-shell/                      the frame every signed-in page renders inside
      AppShell.jsx                  stripe, header, sidebar, main, footer, overlay layer [P3]
      Stripe.jsx                    4 px tricolour stripe [P3]
      Header.jsx                    burger, seal and title, context chip, language switch, bell, avatar [P3]
      Sidebar.jsx                   grouped navigation with badges, collapses to a drawer below 1024 px [P3]
      BottomTabs.jsx                student bottom tab bar on phones [P3]
      Footer.jsx                    copyright, Help and contact ICT, Accessibility, Privacy, version [P3]
      Breadcrumb.jsx, PageTitle.jsx page heading helpers [P3]
      NotificationPanel.jsx         bell popover (phone: full page) [P6]
      ProfileMenu.jsx               avatar popover with Sign out [P3]
      LanguageSwitch.jsx            EN AM OM control (only EN active in the pilot) [P3]
      navConfig.js                  sidebar groups and items per role; no item the role cannot use [P3]
    i18n/
      index.js                      react-i18next setup, English fallback [P3]
      en.json                       all UI text keyed by feature.screen.element [P3 onward]
      am.json, om.json              empty objects in the pilot (post-pilot translation) [P3]
    features/                       one folder per role area; pages and feature components
      student/                      dashboard, start and wizard, status, detail, correct and resubmit, payment, gate, completed record [P5 to P7]
        components/                 DynamicForm, FieldRenderer, ReviewSummary, RouteCard, PaymentEvidenceForm, DocumentUploader, AiAssistantPanel [P5; AiAssistantPanel P11]
      office/                       dashboard, queue, task review, approve and return dialogs, decision recorded, my decisions [P6]
        registrar/                  registrar queue tabs, review with preceding approvals, completed records [P6]
        campus-police/              police receipt verification, photo viewer, access log [P7]
        kennedy/                    cross-college scope tags and notice (shared task pages with scope variant) [P8]
      college-admin/                dashboard, requests, request detail, overdue, offices, staff, records, settings, audit, announcements [P9]
      system-admin/                 dashboard, colleges, users and roles, display titles, workflows, settings, import, audit, announcements, ai-knowledge [P10]
      public/                       VerifyPage (public QR verification) [P6]
      shared/                       NotificationsPage, AnnouncementsPage, ProfilePage, formatters (date, duration, reference, form number), statusMaps [P5]
    styles/
      index.css                     Tailwind layers and global rules (focus ring, reduced motion) [P3]
  tests/
    unit/                           component and formatter tests (Vitest, Testing Library) [P3]
    e2e/                            Playwright role flows and axe checks [P11]
```

### 3.1 Main dependencies (frontend)

| Package | Use |
|---|---|
| react, react-dom, react-router-dom | UI and routing |
| @tanstack/react-query | server state, retries, loading and error states |
| react-hook-form, zod | forms and validation messages |
| react-i18next, i18next | text keys (English only in the pilot) |
| tailwindcss, postcss, autoprefixer | styling from tokens |
| lucide-react | icons |
| @fontsource/inter, @fontsource/noto-sans-ethiopic | self-hosted fonts (never a CDN) |
| @react-oauth/google | Google sign-in button |
| msw | mock server for building before the backend exists |
| vitest, @testing-library/react, @playwright/test, @axe-core/playwright | tests and accessibility checks |
| eslint, prettier | lint and format |

## 4. Environment

### 4.1 `backend/.env.example` (development)

```ini
# ---- runtime ----
NODE_ENV=development
PORT=4000
APP_BASE_URL=http://localhost:5173           # frontend origin: CORS, QR verify links
PUBLIC_VERIFY_BASE_URL=http://localhost:5173 # the QR code opens PUBLIC_VERIFY_BASE_URL/verify/<token>
LOG_LEVEL=info

# ---- database ----
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=change-me-locally
DB_NAME=aau_clearance
DB_NAME_TEST=aau_clearance_test

# ---- session and sign-in ----
SESSION_JWT_SECRET=replace-with-a-long-random-string-at-least-32-chars
SESSION_COOKIE_NAME=aau_session
GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
ALLOWED_EMAIL_DOMAIN=aau.edu.et

# ---- DEV LOGIN (see 4.3). Local development only. ----
# Must be false or absent in production. The server refuses to start otherwise.
DEV_LOGIN_ENABLED=true

# ---- email ----
EMAIL_MODE=console                           # console | smtp
EMAIL_FROM=clearance@aau.edu.et
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=

# ---- files and jobs ----
STORAGE_DRIVER=local                         # local | database (stored_file_blob)
STORAGE_DIR=./storage
SCHEDULER_ENABLED=true
SCHEDULER_INTERVAL_SECONDS=60

# ---- AI Clearance Assistant (Gemini API, backend only; one key serves model + File Search) ----
GEMINI_API_KEY=replace-with-gemini-api-key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FILE_SEARCH_STORE=fileSearchStores/replace-with-store-id
```

### 4.2 `backend/.env.production.example`

Identical keys, with: `NODE_ENV=production`, `DEV_LOGIN_ENABLED=false`, `EMAIL_MODE=smtp`, real `APP_BASE_URL` and `PUBLIC_VERIFY_BASE_URL` (HTTPS), a real `SESSION_JWT_SECRET` and database credentials supplied by the host. Never commit a filled-in file.

### 4.3 Dev login: how it is controlled (rule, not a suggestion)

```js
// backend/src/config/env.js (the only place this is decided)
const devLoginEnabled =
  process.env.DEV_LOGIN_ENABLED === 'true' && process.env.NODE_ENV !== 'production';
```

1. **Disabled by default.** If `DEV_LOGIN_ENABLED` is missing or anything other than the string `true`, dev login is off.
2. **Never in production.** If `NODE_ENV=production` the flag is ignored and treated as off. Additionally, if `NODE_ENV=production` and `DEV_LOGIN_ENABLED=true`, `server.js` logs "DEV_LOGIN_ENABLED must be false in production" and exits with code 1 (fail fast, so a wrong deployment is noticed).
3. **Not registered when off.** `POST /auth/dev-login`, `GET /auth/dev-users` and `POST /dev/jobs/run` are not mounted, so they answer `404 NOT_FOUND`.
4. **Frontend follows the backend.** `GET /auth/dev-users` (404 when off) lists seeded users for the picker. `DevLoginPicker.jsx` renders only when that call succeeds; it is never gated by a Vite flag alone.
5. **Documented here and tested.** Phase 2 acceptance check 6 runs the server with `NODE_ENV=production DEV_LOGIN_ENABLED=true` and expects exit code 1, and with the flag off expects `404`.

`GET /auth/dev-users` is part of the contract (`04_openapi.yaml`, Auth and Dev tags, phase 1 on the API side, picker UI in phase 2).

### 4.4 `frontend/.env.example`

```ini
VITE_API_BASE_URL=/api/v1                    # proxied to the backend in dev
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
VITE_USE_MOCKS=false                         # true: build screens against MSW mock responses
```

## 5. Setup and daily commands

Prerequisites: Node.js 20 or newer, npm 10 or newer, MySQL 8.0.16 or newer (a running server and an account that can create databases), Git. Windows, macOS and Linux are supported.

### 5.1 First-time setup (one setup command, one seed command)

```
git clone <repository-url> aau-clearance
cd aau-clearance
cp backend/.env.example backend/.env        # then edit DB_PASSWORD, SESSION_JWT_SECRET, GOOGLE_CLIENT_ID
cp frontend/.env.example frontend/.env
npm run setup
npm run seed
npm run dev
```

| Command | What it does |
|---|---|
| `npm run setup` | Installs dependencies (workspaces), then executes `docs/03_DATABASE_SCHEMA.sql` on the MySQL server. It **refuses to run when the `DB_NAME` database already has tables** (the schema drops the database) and prints how to reset. |
| `npm run seed` | Loads the demo scenario of `08_SEED_DATA_AND_DEMO_SCRIPT.md` (reference data always; demo people and requests with dates relative to today). Safe to run again: it removes only seeded demo rows. |
| `npm run db:reset` | Asks for confirmation (`--yes` skips it), drops and recreates the database from the schema, then runs the seed. Never run against a database with real data. |
| `npm run dev` | Starts the API on `http://localhost:4000` and the frontend on `http://localhost:5173` together. |
| `npm test` | Backend unit and integration tests (`DB_NAME_TEST`), then frontend unit tests. |
| `npm run test:e2e` | Playwright role flows with axe checks (phase 11). |
| `npm run lint` | ESLint and Prettier check on both workspaces. |
| `npm run build` | Production build of the frontend into `frontend/dist`. |

`runSqlFile.js` understands `DELIMITER` lines (the schema has triggers) and replaces the database name token `aau_clearance` with `DB_NAME` (or `DB_NAME_TEST` in tests), so tests never touch the development database.

### 5.2 Check that it works

1. `GET http://localhost:4000/api/v1/health` returns `{ "status": "ok", "database": "up", ... }`.
2. Open `http://localhost:5173`; the sign-in page shows "Continue with Google" and, in development, the seeded-user picker.
3. Sign in as the demo student (`08_SEED_DATA_AND_DEMO_SCRIPT.md` section 2) and reach the dashboard.

### 5.3 Google sign-in setup (once)

Create an OAuth client (type Web) in the Google Cloud console, add `http://localhost:5173` as an authorised origin, and put the client id in both `.env` files. Only accounts ending `@aau.edu.et` get through; the domain check is repeated on the server (`ALLOWED_EMAIL_DOMAIN`). Two-step verification is a Google Workspace policy of the university (open item in `PROGRESS.md`).

## 6. Optional: Docker Compose for MySQL

```yaml
# docker-compose.yml (database only; run the apps with npm run dev)
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: change-me-locally
    ports:
      - "3306:3306"
    volumes:
      - aau_mysql:/var/lib/mysql
    command: ["--character-set-server=utf8mb4", "--collation-server=utf8mb4_0900_ai_ci"]
volumes:
  aau_mysql:
```

Start with `docker compose up -d`, then use `DB_HOST=127.0.0.1` and the same root password in `backend/.env`.

## 7. Configuration keys (`system_configuration`)

Resolution order for a key: a row for the caller's **college** (keys marked C) or **office type** (keys marked O) first, then the **platform** row. Values are JSON objects `{"value": ...}` (arrays for lists). Code reads them only through `configService.get(key, { collegeId, officeTypeId })`. No default may be hard-coded in code except the safe fallback listed in the last column when the row is missing.

| Key | Scope | Value | Seed default | Used by | Edited on |
|---|---|---|---|---|---|
| `session.inactivity_minutes` | P | integer | 30 | session middleware, SA-16 | Platform Settings |
| `upload.allowed_mime` | P | string list | jpeg, png, pdf | upload middleware, student forms hint | Platform Settings |
| `upload.max_mb` | P | integer | 5 | upload middleware, student forms hint | Platform Settings |
| `notify.email_target_minutes` | P | integer | 5 | email job (BR-065) | Platform Settings |
| `notify.email_retry_limit` | P | integer | 3 | email retry job (BR-066) | Platform Settings |
| `calendar.show_ethiopian_label` | P | boolean | false | date formatter (FR-012) | Platform Settings (post-pilot UI; seed) |
| `calendar.active_year` | P | integer | current year of the seed run | form step 1 context, SA-16 | Platform Settings |
| `calendar.active_semester_label` | P | string | `Semester II` | display only | seed |
| `general.default_language` | P | `en`, `am`, `om` | `en` | i18n default | Platform Settings |
| `pdf.language` | P | `en`, `am`, `om` | `en` | Completion Record | Platform Settings |
| `pdf.template_version` | P | string | `v1` | `pdfService.js`, stored on the document | seed (editor is post-pilot) |
| `deadline.withdrawal_date` | P | date string | run date + 11 days | dashboard banner text, announcements helper | Platform Settings |
| `reminder.after_days` | P, O | number | 2 (Financial Services and Financial Information Center: 3) | reminder job | Platform Settings, per office type |
| `reminder.overdue_after_days` | P, O | number | 3 (Financial types: 5) | reminder job, overdue banner text | Platform Settings, per office type |
| `lost_id.fee_amount` | P, C | number (ETB) | 200 (digital, configurable; BR-047) | Payment 2 instructions, Registrar check | College Settings |
| `lost_id.payment_account` | P, C | string | `Sample Bank 1000 0000 0000` (to confirm) | Payment 2 instructions | College Settings |
| `lost_id.payment_instructions_en` | P, C | string | `Pay at any branch or digitally and upload the receipt and transaction ID.` | Payment 2 screen | College Settings |
| `lost_id.police_fee_hint` | P | string | `300 ETB (cash, configurable; BR-047)` | Payment 1 screen note | seed |
| `chatbot.enabled` | P | boolean | true | AI Clearance Assistant toggle | Platform Settings |
| `chatbot.per_student_per_minute` | P | integer | 3 (to confirm) | AI rate limiting (BR-076) | Platform Settings |
| `chatbot.per_student_per_day` | P | integer | 30 (to confirm) | AI per-student daily limit (BR-076) | Platform Settings |
| `chatbot.global_per_minute` | P | integer | 10 (to confirm) | AI global throttle (NFR-012.4) | Platform Settings |
| `chatbot.global_per_day` | P | integer | 400 (to confirm) | AI global daily cap (NFR-012.4) | Platform Settings |
| `chatbot.max_message_chars` | P | integer | 1000 | Student question validation | Platform Settings |
| `chatbot.retention_days` | P | integer | 180 (to confirm) | Conversation retention job (BR-076) | Platform Settings |
| `chatbot.disclaimer_en` | P | string | Informational notice (BR-072) | AI panel banner | Platform Settings |
| `knowledge.max_file_mb` | P | integer | 20 | Knowledge doc upload validation | Platform Settings |
| `knowledge.allowed_mime` | P | string list | pdf, docx, txt, md | Knowledge doc upload validation | Platform Settings |
| `knowledge.index_retry_limit` | P | integer | 3 | File Search indexing retries | Platform Settings |

Rules: a row for scope C or O never exists for a key not marked C or O; `reminder.overdue_after_days` must be greater than `reminder.after_days` for the same scope (validated on save); changing a setting applies to new records only and writes an audit entry.

## 8. API path group to code ownership

| API group (04) | Backend module | Frontend feature | Phase |
|---|---|---|---|
| `/health`, `/auth/*`, `/me/*` | health, auth, me | auth, shared | 1, 2 |
| `/forms*`, `/lookups/*` | forms, lookups | student | 4 |
| `/student/dashboard`, `/requests*`, `/files/*` | student, requests, files | student | 5 |
| `/notifications*`, `/announcements*`, `/public/*`, `/office/*` (queue, review, decisions, records), completion | notifications, announcements, public, office | office, shared, public | 6 |
| payments, gate, `/office/.../payment-verification`, student photo, access log | requests, office | student, office/campus-police | 7 |
| Kennedy scope tags, Evening and Graduate fields | office, forms | office/kennedy, student | 8 |
| `/college/*`, `/manage/announcements*` | college, manage-announcements | college-admin | 9 |
| `/admin/*`, `/admin/knowledge-documents*`, `/admin/ai-usage` | admin, ai | system-admin | 10 |
| `/ai/*`, `/dev/*`, scheduler | ai, dev, jobs | student (AI panel) | 11 |
