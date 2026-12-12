# 07_DESIGN_TOKENS_AND_COMPONENTS: tokens, components, and Corrections Register

Read with `00_OVERVIEW.md` and `02_ROLES_AND_ROUTES.md`. Design PNGs in `design-reference/screens/` are visual guidance only. Where a PNG disagrees with the contract (`04_openapi.yaml`, `03_DATABASE_SCHEMA.sql`, `02_ROLES_AND_ROUTES.md`), the contract wins and the difference is recorded in the Corrections Register below.

> **Note on frontend manual:** No standalone `tailwind.config.js` file was present in the repository at documentation freeze; tokens below are derived directly from the four delivered design-reference specifications (`00_Mobile_Spec.md`, `00_Office_Desktop_Spec.md`, `00_College_Admin_Desktop_Spec.md`, `00_System_Admin_Desktop_Spec.md`) and WCAG 2.2 AA contrast requirements (≥ 4.5:1 normal text, ≥ 3:1 UI components).

## 1. Design tokens (`frontend/src/design-system/tokens.css` & `tailwind.config.js`)

### 1.1 Colour palette (AAU seal identity)
| Token | CSS variable | Hex | Usage |
|---|---|---|---|
| Navy (brand / sidebar) | `--color-navy` | `#12397A` | Desktop sidebar background, primary header accents |
| Navy Dark | `--color-navy-dark` | `#0C2654` | Active sidebar item, hover on navy |
| Primary Blue | `--color-primary` | `#1D5FB4` | Primary action buttons, links, active tabs, focus ring |
| Primary Blue Hover | `--color-primary-hover` | `#174C92` | Primary button hover |
| Tricolour Red | `--color-stripe-red` | `#B91C1C` | 4 px top identity stripe (segment 1) |
| Tricolour Gold | `--color-stripe-gold` | `#D97706` | 4 px top identity stripe (segment 2) |
| Tricolour Blue | `--color-stripe-blue` | `#12397A` | 4 px top identity stripe (segment 3) |
| Success / Approved | `--color-success` | `#15803D` | Approve button, Approved status pill (`#DCFCE7` bg, `#166534` text) |
| Warning / Pending | `--color-warning` | `#B45309` | Pending / In review / Resubmitted pill (`#FEF3C7` bg, `#92400E` text) |
| Danger / Returned / Overdue | `--color-danger` | `#B91C1C` | Return/Sign-out buttons, Returned & Overdue pills (`#FEE2E2` bg, `#991B1B` text) |
| Neutral / Not started | `--color-neutral` | `#475569` | Not started / Not applicable / Draft pills (`#F1F5F9` bg, `#334155` text) |
| Info / Central | `--color-info` | `#1D4ED8` | Info banners, cross-college scope badge (`#DBEAFE` bg, `#1E40AF` text) |
| Surface / Canvas | `--color-bg` / `--color-surface` | `#F8FAFC` / `#FFFFFF` | Page canvas and card surfaces |
| Border | `--color-border` | `#E2E8F0` | Card borders, table dividers, input outlines |
| Text Primary / Muted | `--color-text` / `--color-text-muted` | `#0F172A` / `#475569` | Body text and secondary labels (≥ 4.5:1 on white) |

### 1.2 Typography, spacing, radii, and breakpoints
- **Fonts (self-hosted, never CDN):** `Inter` (`@fontsource/inter`) for Latin text; `Noto Sans Ethiopic` (`@fontsource/noto-sans-ethiopic`) for Amharic (post-pilot ready).
- **Type scale:** Page title `24px/32px` semibold (`20px/28px` mobile); section title `18px/26px` semibold; card title `16px/24px` semibold; body `14px/20px` regular; caption/table meta `12px/16px` medium.
- **Spacing & layout:** 4 px base grid; desktop sidebar `256px` (collapsed `64px`), top tricolour stripe `4px`, header `64px` desktop / `56px` mobile, max content width `1280px`.
- **Radii & elevation:** Cards `8px`, inputs/buttons `6px`, pills `9999px`; subtle card border `1px solid #E2E8F0` + light shadow on popovers/dialogs.
- **Breakpoints:** Mobile `360px–767px` (single column, bottom tabs on top-level student pages, drawer menu, sticky form bar, touch targets ≥ `44 × 44px`); Tablet `768px–1023px` (drawer sidebar); Desktop `≥ 1024px` (collapsible sidebar).
- **Accessibility:** Visible `2px` focus ring (`--color-primary` with `2px` offset); `prefers-reduced-motion` disables non-essential transitions; status pills are always text-based (never colour alone, NFR-002.2).

## 2. Shared component inventory (`frontend/src/design-system/components/`)
- **Primitives:** `Button` (`primary`, `secondary`, `approve` green, `danger` red outline/solid, `ghost`), `StatusPill` (text-only pill mapped to canonical status colours), `Field`, `Select`, `Textarea`, `Checkbox`, `Radio`, `Toggle`, `SearchInput`, `FileUpload` (validates MIME/size from settings, shows uploaded chips).
- **Layout & feedback:** `Card`, `KpiTile`, `Banner` (`info`, `warning`, `danger`, `success`), `Tabs`, `FilterChips`, `DataTable` (collapses to cards on `< 768px`), `Pagination`, `Avatar`, `EmptyState`, `ErrorState`, `Skeleton`, `Toast`.
- **Workflow-specific:** `FormStepper` (4-segment student wizard), `RouteDots` (preceding/full route progress), `Timeline` (append-only request history), `Bar` (horizontal workload/scope bar), `Dialog` (focus-trapped modal for Approve, Return, Confirm, Session Timeout), `Popover` (Notification panel, Profile menu).
- **App shell (`frontend/src/app-shell/`):** `Stripe`, `Header`, `Sidebar`, `BottomTabs`, `Footer`, `Breadcrumb`, `PageTitle`, `NotificationPanel`, `ProfileMenu`, `LanguageSwitch` (EN active; AM/OM disabled in pilot), `navConfig.js`.
- **Icons (`icons.js`):** Lucide React icons only, 16–20 px, `aria-hidden="true"` when paired with text.

## 3. Design Corrections Register (`DC-01` to `DC-36`)

Every place where the build differs from a design PNG. Entries `DC-01` to `DC-25` are the core register cited in `00_OVERVIEW.md`; `DC-26` to `DC-36` are additional corrections already cited in `02_ROLES_AND_ROUTES.md` and `04_openapi.yaml`.

| ID | Affected screens | What differs from the PNG (contract rule) | Source |
|---|---|---|---|
| **DC-01** | STU-11..13, 21..23, 31..33, 41..43 | Form fields and Review summary are rendered dynamically from `form_field_definition`, not hard-coded per screen. | `02` §5.2, `03` |
| **DC-02** | STU-11..41, M-09..16 | Student data comes only from imports (`getStudent`); `student_number` prefix is never hard-coded; request reference uses `YYYY-TT-NNNNNN` per type per year. | `02` §7, `03` |
| **DC-03** | STU-10..41, M-08, M-09 | Academic context, `year_class`, and `semester` come locked from the student record (no editable year chips). | `02` §5.2, §7 |
| **DC-04** | OFF-02, CA-04, SA-17 | Overdue banner text and reminder/overdue thresholds come from `system_configuration` per office type, never hard-coded day counts. | `02` §5.3, `04` |
| **DC-05** | STU-45, M-18, REG-05, CA-20 | Lost ID fee amount (`200` ETB digital for Payment 2; `300` ETB cash for Payment 1), bank account, and instructions come from `lost_id.*` settings (college override first, then platform). | `02` §5.2, `03`, `04`, BR-047 |
| **DC-06** | STU-10..40, SA-12, `FormSummary` | Official form number displays by `form_no_status`: confirmed number (`FORM CWR/01/2015`), number + `(to confirm)` (`CWR/14/07 (to confirm)`), or `No printed form number`. | `02` §5.5, `03`, `04` |
| **DC-07** | STU-12, M-11, `RouteStep` | Conditional stages that do not apply (e.g. Financial Services for non-foreign undergrad) are returned with `applies = false` and state `NOT_APPLICABLE` (skipped), excluded from approved-office denominator. | `04` |
| **DC-08** | All headers, queues, tables | Office and role display titles come from `office.title_*` and `role_title` resolved by the API; frontend never branches on title text. | `03`, BR-004 |
| **DC-09** | STU-11, STU-31 | `department` is a locked `RECORD` field on Undergraduate and Graduate forms, derived from `student_profile.department_id`. | `02` §7 |
| **DC-10** | STU-42, M-17, CP-02 | Lost ID Payment 1 (`WOREDA_POLICE`) captures `receiptNo`, `receiptDate`, `station`, `amountEntered`, and uploaded receipt file in Part II. | `02` §5.2, `03` |
| **DC-11** | STU-31, M-15, ADV-01 | Graduate Part I includes `thesis_status` (`NOT_APPLICABLE`, `PROPOSAL_NOT_APPROVED`, `PROPOSAL_APPROVED`, `THESIS_SUBMITTED`, `DEFENDED`) driven by `form_field_definition`. | `02` §7, `03` |
| **DC-12** | CA-06, SA-13, SA-15 | College Admin `/college/offices` manages all college offices (incl. Student Services, Finance, Bookstore, Property, Student Business Affairs, Campus Police); the "University-wide offices" card on CA-06 PNG is removed. Only Kennedy Library has `scope_type = CROSS_COLLEGE` in pilot. | `02` §5.4, `03`, `04` |
| **DC-13** | SA-04, SA-13, SA-15 | Stage office resolution uses `cross_college_scope` + `college.campus` (`6 Kilo` colleges use Kennedy Library locally; Graduate & Lost ID use Kennedy for all colleges). | `02` §5.5, `03`, `04` |
| **DC-14** | CA-02, CA-03, SA-* | Supervisor boundary banner wording is standardised: *"Monitoring only. You cannot approve or return an office task (BR-007, FR-017)."* | `02` §1, §5.4 |
| **DC-15** | REG-06, CA-13 | Request becomes `COMPLETED` on Registrar approval (BR-053). College Admin `Mark as filed` is a secondary/primary-blue button (never green) and sets `college_record.record_state = FILED` without altering request status. | `02` §5.3–5.4, `04` |
| **DC-16** | — | to be filled after PNG review | — |
| **DC-17** | STU-51, M-21 | Student may cancel an `IN_REVIEW` request only while no office has decided; button is shown only when `actions.canCancel` is true. | `02` §5.2 |
| **DC-18** | STU-12, STU-51, `RouteDotState` | Student-facing route dots map stored `WAITING` → `NOT_STARTED` and `SKIPPED` → `NOT_APPLICABLE`. | `04` |
| **DC-19** | — | to be filled after PNG review | — |
| **DC-20** | — | to be filled after PNG review | — |
| **DC-21** | STU-46, M-19 | Gate display overall status is the request's actual status (`IN_REVIEW` until Registrar approves, then `COMPLETED`) with explicit "Not an approval" notice. | `02` §5.2, `04` |
| **DC-22** | STU-53, M-23, REG-08 | Completion Record preview and PDF show each approver's **full name** (never initials) and every route step that applied. | `02` §5.2, `04` |
| **DC-23** | STU-02, M-04, OFF-09 | Announcements page uses tabs `All`, `Deadlines`, `University`, `My college` (plus `Unread` filter for staff). | `02` §5.1 |
| **DC-24** | SA-01 | Platform console integration tiles derive status from one live health check record rather than separate mocked cards. | `02` §5.5 |
| **DC-25** | STU-01, M-01 | Student dashboard "Active requests" KPI counts requests in `IN_REVIEW` or `RETURNED` (excludes drafts and completed/cancelled). | `04` |
| **DC-26** | STU-01, OFF-02, REG-01 | Dashboard KPI tiles come from the API list and use the exact same query counts as the corresponding queue/list tabs. | `02` §5.2–5.3 |
| **DC-27** | — | to be filled after PNG review | — |
| **DC-28** | `/verify`, `/notifications`, `/college/audit`, `/help`, `/accessibility`, `/privacy`, `/not-found`, STU-51 tabs | New pilot routes/tabs without dedicated desktop PNGs follow the shared AppShell and table/card patterns (e.g., `/college/audit` follows SA-22; STU-51 Details/Documents/History tabs follow M-21). | `02` §5.1–5.4 |
| **DC-29** | — | to be filled after PNG review | — |
| **DC-30** | STU-31, M-15 | Graduate form uses `clearance_trigger` (`WITHDRAWAL` or `GRADUATION`) + `trigger_date` to compute the 14-day return limit. | `02` §7 |
| **DC-31** | STU-52, M-22, OFF-06 | Returning a task requires reason category, written reason, and ≥ 1 `correctable_item`; `/correct` unlocks **only** those flagged items. | `02` §5.2–5.3 |
| **DC-32** | STU-42, STU-51 | Lost ID Payment 1 is collected in Part II; Payment 2 opens via an action card on Request Detail when `actions.openPayment` is set (at Registrar stage). | `02` §5.2 |
| **DC-33** | STU-05, M-05 | Students cannot upload their own profile photo on `/profile`; staff roles may upload via `POST /me/photo`. | `02` §5.1 |
| **DC-34** | REG-02 | Registrar `/office/tasks` adds `Waiting` and `Payment 2` tabs in addition to standard office queue tabs. | `02` §5.3 |
| **DC-35** | SA-13 | Workflow editor shows `"Mandatory when it applies"` and a read-only resolved scope label derived from `cross_college_scope`. | `02` §5.5 |
| **DC-36** | — | to be filled after PNG review | — |
