# Phase 02: Google Sign-In, Sessions, Role and Scope Guards

## 1. Goal and target date
- **Goal:** Implement Google OAuth ID-token sign-in restricted to `@aau.edu.et`, sliding 30-minute JWT httpOnly cookie sessions, CSRF protection, server-side role and scope guards, profile read/update, and frontend auth routing (`/signin`, `/access-denied`, `/profile`, `/not-found`).
- **Target date:** 19 Dec 2026 *(Progress Report 2 track: Phases 1–3; inside Cut Line 1–6)*.

## 2. Prerequisites
- Phase 01 complete (`phase 01 done`), MySQL schema & seed running.

## 3. In scope and out of scope
- **In scope:** `googleVerifier.js`, `sessionService.js`, `studentRecord.js` (`getStudent`), `displayTitles.js`; middleware `session.js`, `requireRole.js`, `scope.js`, `csrf.js`, `rateLimit.js`; `/auth/google`, `/auth/logout`, `/auth/me`, `/me/profile` (GET/PATCH); frontend `AuthContext.jsx`, `RoleGuard.jsx`, `SignInPage.jsx`, `DevLoginPicker.jsx`, `NoRolePage.jsx`, `SessionTimeoutDialog.jsx`, `routes.jsx`, basic `/profile` and `/not-found`; backend integration test harness (`tests/helpers/`).
- **Out of scope:** Staff photo upload `/me/photo` (Phase 6), full design system & responsive shell polish (Phase 3), workflow engine (Phase 4).

## 4. Task checklist (build order)
- [ ] Implement `backend/src/services/googleVerifier.js` (verifies ID token + `ALLOWED_EMAIL_DOMAIN`, rejects others with `403 DOMAIN_NOT_ALLOWED`, BR-001) and `sessionService.js` (JWT in `aau_session` httpOnly cookie, sliding expiry from `session.inactivity_minutes`, BR-003).
- [ ] Implement `backend/src/services/studentRecord.js` (`getStudent(studentId)` — sole reader of `student_profile`) and `displayTitles.js` (resolves `role_title` + `office.title_*` per college/language, BR-004).
- [ ] Implement middleware: `session.js` (`401 UNAUTHENTICATED` / `SESSION_EXPIRED`), `requireRole.js` (expands `OFFICE_ROLES`, `ANY_AUTHENTICATED`; `403 FORBIDDEN`; never allows supervisors on office actions, BR-007), `scope.js` (`404 NOT_FOUND` on cross-college/cross-office/other-student access), `csrf.js` (`X-Requested-With: aau-clearance`), `rateLimit.js` (`/auth/*`).
- [ ] Complete `modules/auth/*` (`signInWithGoogle`, `logout`, `getMe`) and `modules/me/*` (`getMyProfile`, `updateMyProfile`).
- [ ] Build frontend `src/api/endpoints/auth.js` & `me.js`, `src/auth/` (`AuthContext`, `RoleGuard`, `SignInPage`, `DevLoginPicker`, `NoRolePage`, `SessionTimeoutDialog`), `src/routes.jsx`, and `src/App.jsx`.
- [ ] Add integration test helpers (`backend/tests/helpers/`) and auth/RBAC tests (`T-AUTH-01` to `T-AUTH-04`, `T-RBAC-01`, `T-RBAC-04`, `T-CSRF-01`).

## 5. Tables and endpoints touched
- **Tables:** `user_account`, `student_profile`, `role`, `role_assignment`, `role_title`, `office`, `college`, `v_active_role_assignment`, `system_configuration`, `audit_log`.
- **Endpoints (`04_openapi.yaml`):** `POST /auth/google` (`signInWithGoogle`), `POST /auth/logout` (`logout`), `GET /auth/me` (`getMe`), `GET /me/profile` (`getMyProfile`), `PATCH /me/profile` (`updateMyProfile`).

## 6. Screens
- **UI IDs:** Shared entry (no UI number), `UI-01`–`UI-06` shared auth/profile screens.
- **PNGs:** `OFF-00_staff_sign_in_landing.png`, `M-00_sign_in.png`, `OFF-01_access_denied_no_role.png`, `OFF-13_session_timeout.png`, `M-24_session_timeout_bottom_sheet.png`, `STU-05_my_profile.png`, `M-05_profile_me_tab_with_sign_out.png`, `OFF-12_my_profile.png`, `CA-23_my_profile.png`, `SA-26_my_profile.png`.

## 7. Acceptance checks
1. `POST /auth/google` with a non-`@aau.edu.et` mocked token returns `403 DOMAIN_NOT_ALLOWED`; with an unimported `@aau.edu.et` email returns `403 NO_ROLE` and UI routes to `/access-denied?reason=NO_ROLE`.
2. Expired session (> 30 min inactivity) returns `401 SESSION_EXPIRED` and opens `SessionTimeoutDialog` with a single "Sign in again" button.
3. Mutating calls without `X-Requested-With: aau-clearance` return `403 CSRF_REJECTED`.
4. With `DEV_LOGIN_ENABLED=false`, `POST /auth/dev-login` and `GET /auth/dev-users` return `404`; `DevLoginPicker` does not render.
5. Signed-in student navigating to `/office`, `/college`, or `/admin` lands on `/access-denied?reason=FORBIDDEN`.
6. `PATCH /me/profile` updates phone/language/notification prefs only; locked identity fields cannot be modified; students cannot upload a photo (DC-33).
7. `npm run lint` and `npm test` pass.

## 8. Drop-order position
- **Never dropped** (security foundation inside Cut Line, Phases 1–6).

## 9. Commit message
`phase 02 done`
