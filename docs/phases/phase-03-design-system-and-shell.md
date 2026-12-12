# Phase 03: Design System, App Shell, Shared States, and 360 px Layout

## 1. Goal and target date
- **Goal:** Build the AAU design system (`tokens.css`, `tailwind.config.js`, shared UI components), the role-aware `AppShell` (tricolour stripe, header, collapsible desktop sidebar, mobile drawer & student bottom tabs, footer), English i18n scaffolding, static footer pages, and MSW mock harness—verified at 360 px and WCAG 2.2 AA.
- **Target date:** 23 Dec 2026 *(Completes Progress Report 2 milestone: Phases 1–3; inside Cut Line 1–6)*.

## 2. Prerequisites
- Phase 02 complete (`phase 02 done`).
- Read `07_DESIGN_TOKENS_AND_COMPONENTS.md` and `02_ROLES_AND_ROUTES.md` §4 & §5.1.

## 3. In scope and out of scope
- **In scope:** `frontend/tailwind.config.js`, `src/design-system/tokens.css`, `icons.js`, all shared components in `src/design-system/components/`; `src/app-shell/` (`AppShell`, `Stripe`, `Header`, `Sidebar`, `BottomTabs`, `Footer`, `Breadcrumb`, `PageTitle`, `ProfileMenu`, `LanguageSwitch` with EN active / AM & OM disabled, `navConfig.js`); `src/i18n/` (`index.js`, `en.json`, empty `am.json`/`om.json`); self-hosted `@fontsource/inter` & `@fontsource/noto-sans-ethiopic`; static `/help`, `/accessibility`, `/privacy`; MSW setup (`VITE_USE_MOCKS=true`); frontend unit tests.
- **Out of scope:** Live NotificationPanel API data (Phase 6), live student/office/admin feature pages (Phases 5–10), Amharic/Afaan Oromoo translations (post-pilot).

## 4. Task checklist (build order)
- [ ] Configure `frontend/tailwind.config.js`, `src/design-system/tokens.css`, `src/styles/index.css` (focus ring, `prefers-reduced-motion`), self-hosted fonts, and AAU seal placeholder in `frontend/public/`.
- [ ] Build `src/design-system/icons.js` (Lucide mapping) and primitive/layout/workflow components (`Button`, `StatusPill`, `Field`, `Select`, `Textarea`, `Checkbox`, `Radio`, `Toggle`, `Banner`, `Card`, `KpiTile`, `Tabs`, `FilterChips`, `SearchInput`, `DataTable`, `Pagination`, `Avatar`, `RouteDots`, `Timeline`, `Bar`, `Dialog`, `Popover`, `Toast`, `FileUpload`, `EmptyState`, `ErrorState`, `Skeleton`, `FormStepper`).
- [ ] Build `src/i18n/` (`en.json` keys for shell, auth, statuses, shared states, static pages) and `src/features/shared/formatters.js` (`Africa/Addis_Ababa` dates) + `statusMaps.js`.
- [ ] Build `src/app-shell/` (`Stripe`, `Header`, `Sidebar`, `BottomTabs`, `Footer`, `Breadcrumb`, `PageTitle`, `ProfileMenu`, `LanguageSwitch`, `navConfig.js` matching `02_ROLES_AND_ROUTES.md` §4, `AppShell`).
- [ ] Add static pages `/help`, `/accessibility`, `/privacy` (DC-28) and wire MSW mock handlers (`src/api/mocks/`) for OpenAPI fixtures.
- [ ] Write Vitest + Testing Library unit tests for `StatusPill`, `RouteDots`, `Dialog` focus trap, `AppShell` nav per role, and date formatters.

## 5. Tables and endpoints touched
- **Tables:** None (frontend-only phase; uses existing `/auth/me` from Phase 2).
- **Endpoints (`04_openapi.yaml`):** `GET /auth/me` (`getMe`), `POST /auth/logout` (`logout`) + MSW mocks for upcoming phases.

## 6. Screens
- **UI IDs:** Shared shell across `UI-01`–`UI-07`.
- **PNGs:** `M-02_navigation_drawer_burger_open.png`, `M-06_language_picker_bottom_sheet.png`, `STU-04_profile_menu_sign_out_avatar_open.png`, `OFF-11_profile_menu_sign_out_avatar_open.png`, `CA-22_profile_menu_sign_out.png`, `SA-25_profile_menu_sign_out.png`.

## 7. Acceptance checks
1. Desktop (`1366×768`) renders 4 px tricolour stripe, 64 px header with seal, context chip, disabled AM/OM language switch, bell, avatar menu, collapsible navy `#12397A` sidebar, and footer.
2. Mobile (`360×800`) renders slide-in drawer, student bottom tabs on top-level routes, zero horizontal scrolling (`scrollWidth <= 360`), and all interactive targets ≥ 44×44 px.
3. `StatusPill` always displays text (never colour alone) with ≥ 4.5:1 text contrast; `Dialog` traps focus and closes on Escape.
4. Sidebar displays only items for the active `roleCode` (zero post-pilot items rendered; zero Approve/Return controls for supervisors).
5. `npm run lint`, `npm test`, and `npm run build` pass cleanly.

## 8. Drop-order position
- **Never dropped** (UI foundation inside Cut Line, Phases 1–6).

## 9. Commit message
`phase 03 done`
