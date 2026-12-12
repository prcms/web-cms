# Phase 01: Skeleton, Schema, Seed Scenario, and Dev Login

## 1. Goal and target date
- **Goal:** Scaffold the monorepo (`backend/`, `frontend/`, `scripts/`, root `package.json`, optional `docker-compose.yml`), execute `docs/03_DATABASE_SCHEMA.sql` on MySQL 8, implement the synthetic relative-date seed (`08_SEED_DATA_AND_DEMO_SCRIPT.md`), and expose `/api/v1/health` plus dev-only login.
- **Target date:** 15 Dec 2026 *(Progress Report 2 track: Phases 1–3; inside Cut Line 1–6)*.

## 2. Prerequisites
- Node.js 20+, npm 10+, MySQL 8.0.16+ (or Docker Compose), Git.
- Read `00_OVERVIEW.md`, `03_DATABASE_SCHEMA.sql`, `04_openapi.yaml`, `05_PROJECT_STRUCTURE.md`, `06_CONTRIBUTING_AND_CODING_RULES.md`, `08_SEED_DATA_AND_DEMO_SCRIPT.md`.

## 3. In scope and out of scope
- **In scope:** Root npm workspaces & scripts (`setup`, `seed`, `db:reset`, `dev`, `test`, `lint`, `build`); `backend/.env.example`, `backend/.env.production.example`, `frontend/.env.example` (placeholders only, including `GEMINI_*` names); Express app shell (`env.js`, `constants.js`, `logger.js`, `pool.js`, `runSqlFile.js`, `validate.js`, `errorHandler.js`, `configService.js`, `errors.js`, `dates.js`, `pagination.js`); `/health`, `/auth/dev-users`, `/auth/dev-login` (gated by `DEV_LOGIN_ENABLED=true && NODE_ENV !== 'production'`); `backend/src/seed/*` (reference data, organisation, people, request skeleton); Vite + React + Tailwind + `api/client.js` skeleton; ESLint + Prettier + Vitest config.
- **Out of scope:** Google OAuth verification, role/scope guards (Phase 2), full design system & app shell (Phase 3), workflow engine (Phase 4).

## 4. Task checklist (build order)
- [ ] Create root `package.json` (workspaces `backend`, `frontend`), `.gitignore` additions (`storage/`, `coverage/`), `docker-compose.yml`, and `scripts/setup.js` + `scripts/db-reset.js`.
- [ ] Create `backend/.env.example`, `backend/.env.production.example`, `frontend/.env.example` matching `05_PROJECT_STRUCTURE.md` §4 (no real keys).
- [ ] Implement `backend/src/config/` (`env.js` with fail-fast on `NODE_ENV=production && DEV_LOGIN_ENABLED=true`, `constants.js`, `logger.js`).
- [ ] Implement `backend/src/db/` (`pool.js` with `time_zone: '+00:00'`, `runSqlFile.js` handling `DELIMITER` and DB name substitution) and `backend/src/utils/` (`errors.js`, `dates.js`, `pagination.js`).
- [ ] Implement `backend/src/services/configService.js` (OFFICE_TYPE / COLLEGE override → PLATFORM resolution).
- [ ] Implement `backend/src/app.js`, `server.js`, `middleware/validate.js`, `middleware/errorHandler.js`, `modules/health/*`, and dev-only routes in `modules/auth/*`.
- [ ] Implement `backend/src/seed/` (`run.js`, `scenario.js`, `referenceData.js`, `organisation.js`, `people.js`, `requests.js` skeleton) with dates relative to `RUN_DATE`.
- [ ] Scaffold `frontend/` (`package.json`, `vite.config.js` proxying `/api` to `:4000`, `postcss.config.js`, `index.html`, `src/main.jsx`, `src/api/client.js`, ESLint/Prettier, Vitest).
- [ ] Run `docs/03_DATABASE_SCHEMA.sql` on real MySQL 8; record any SQL syntax fix in `docs/PROGRESS.md`.

## 5. Tables and endpoints touched
- **Tables:** All tables created by `docs/03_DATABASE_SCHEMA.sql`; seeded: `college`, `department`, `program`, `office`, `cross_college_scope`, `user_account`, `student_profile`, `role_assignment`, `form_type`, `workflow_definition`, `workflow_stage`, `form_field_definition`, `document_requirement`, `payment_type`, `return_reason_category`, `correctable_item`, `checklist_item`, `system_configuration`, `announcement`, `announcement_text`.
- **Endpoints (`04_openapi.yaml`):** `GET /health` (`getHealth`), `GET /auth/dev-users` (`listDevUsers`), `POST /auth/dev-login` (`devLogin`).

## 6. Screens
- **UI IDs / PNGs:** None (minimal smoke landing in `frontend/src/main.jsx` confirming API health).

## 7. Acceptance checks
1. `npm run setup` installs dependencies and executes `docs/03_DATABASE_SCHEMA.sql` on MySQL 8 with exit code 0; running `npm run setup` a second time refuses cleanly when tables already exist.
2. `npm run seed` loads all demo colleges, offices, accounts, workflows, and settings from `08_SEED_DATA_AND_DEMO_SCRIPT.md`; running `npm run seed` twice is idempotent.
3. `GET http://localhost:4000/api/v1/health` returns `200` with `{ "status": "ok", "database": "up", "time": "..." }`.
4. With `DEV_LOGIN_ENABLED=true`, `GET /api/v1/auth/dev-users` returns the seeded users and `POST /api/v1/auth/dev-login` sets the `aau_session` cookie.
5. With `NODE_ENV=production` and `DEV_LOGIN_ENABLED=true`, `node backend/src/server.js` logs `"DEV_LOGIN_ENABLED must be false in production"` and exits with code 1.
6. `npm run lint` and `npm test` pass with zero errors.

## 8. Drop-order position
- **Never dropped** (foundation inside Cut Line, Phases 1–6).

## 9. Commit message
`phase 01 done`
