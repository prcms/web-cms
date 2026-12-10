# AAU Clearance Management System – System Administrator · Desktop Design
Viewport 1280 px wide, PNG @1x. Same identity as the student, office and college-administrator sets: tricolour stripe, AAU seal, navy sidebar `#12397A`, blue actions `#1D5FB4`, green ok `#15803D`, red danger/sign-out `#B91C1C`, Inter font, red numbered markers.

## Scope of this set
- **UI-02 System Administrator Interface** (UC-02, UC-03, UC-28 to UC-32, UC-45). Landing, access denied and session timeout are shared and copied unchanged into `06_shared_pages_reused/`.
- Sample data is synthetic (colleges, people and dates, 8 Dec 2026).

## Shared shell on every page
- **Header:** burger · AAU seal + title · context chip (Addis Ababa University · System Administrator · Platform) · EN/AM/OM · bell with badge · avatar + name menu (**Sign out** inside).
- **Sidebar, grouped:** PLATFORM (Dashboard, Platform Monitoring) · ORGANISATION (Colleges, Users & Roles, Roles & Permissions, Display Titles) · WORKFLOWS (Form Workflows, Cross-College Offices) · CONFIGURATION (Platform Settings, Integrations, Data Import) · OVERSIGHT (Global Reports, Audit Log, Announcements). Bottom: **Sign out**, Help & guide, collapse.
- **Footer:** © 2026 Addis Ababa University · Office of the Registrar · Clearance Management System · links · Prototype v0.1 · EN.
- **Rules visible in the design:** the System Administrator never approves, returns or alters an office decision (FR-017, BR-007); audit records are append-only (FR-112); every configuration change is audited (BR-067).

## Screen index
| File | Screen |
|---|---|
| `SA-01_platform_console_dashboard.png` | System Administrator · Platform console (Dashboard) |
| `SA-02_platform_monitoring.png` | System Administrator · Platform Monitoring |
| `SA-03_colleges_list.png` | System Administrator · Colleges |
| `SA-04_register_edit_college.png` | System Administrator · Register / edit college |
| `SA-05_college_detail.png` | System Administrator · College detail |
| `SA-06_create_college_administrator_dialog.png` | System Administrator · Create College Administrator (dialog) |
| `SA-07_users_and_roles.png` | System Administrator · Users & Roles |
| `SA-08_assign_role_and_scope.png` | System Administrator · Assign role and scope |
| `SA-09_deactivate_account_dialog.png` | System Administrator · Deactivate account (dialog) |
| `SA-10_roles_and_permissions.png` | System Administrator · Roles & Permissions |
| `SA-11_display_titles.png` | System Administrator · Display Titles |
| `SA-12_form_workflows_list.png` | System Administrator · Form Workflows |
| `SA-13_workflow_editor_undergraduate.png` | System Administrator · Workflow editor (Undergraduate) |
| `SA-14_publish_workflow_version_dialog.png` | System Administrator · Publish workflow version (dialog) |
| `SA-15_cross_college_office_scope.png` | System Administrator · Cross-College Offices |
| `SA-16_platform_settings_general.png` | System Administrator · Platform Settings (General & uploads) |
| `SA-17_platform_settings_reminders.png` | System Administrator · Platform Settings (Reminders & escalation) |
| `SA-18_platform_settings_pdf_template.png` | System Administrator · Platform Settings (PDF completion record) |
| `SA-19_integrations.png` | System Administrator · Integrations |
| `SA-20_data_import.png` | System Administrator · Data Import |
| `SA-21_global_reports.png` | System Administrator · Global Reports |
| `SA-22_audit_log.png` | System Administrator · Audit Log |
| `SA-23_announcements_global.png` | System Administrator · Announcements |
| `SA-24_notification_panel_bell_open.png` | System Administrator · Notification panel (bell open) |
| `SA-25_profile_menu_sign_out.png` | System Administrator · Profile menu with Sign out |
| `SA-26_my_profile.png` | System Administrator · My profile |
| `SA-ROLES_system_admin_scope_reference.png` | Reference · System Administrator scope |
| `SA-MAP_system_admin_interface_map.png` | Reference · System Administrator interface map |

## SA-01 · Platform console (Dashboard)
**Purpose:** Home after sign-in: platform-wide overview without access to individual office decisions.

**File:** `SA-01_platform_console_dashboard.png`
1. Boundary banner: the System Administrator never approves, returns or alters a decision (FR-017, BR-007).
2. Five global KPIs; only aggregates, no student data.
3. Colleges at a glance: administrator, pending, overdue, turnaround. A college without administrator is flagged (FR-010).
4. Needs attention: missing administrators, draft workflow versions, expiring accounts, failed e-mails.
5. Integration status: only Google sign-in and e-mail are configured; ISIMS, payment and police are not approved (FR-015).
6. Latest configuration changes, each also stored in the audit log (BR-067).

## SA-02 · Platform Monitoring
**Purpose:** Health and usage of the platform (FR-016).

**File:** `SA-02_platform_monitoring.png`
1. Sign-ins, refused domains, e-mail timeliness and delivery failures against the rules BR-001, BR-065, BR-066.
2. Service status table with last check; a degraded e-mail service explains the failed deliveries.
3. Usage trend of submitted requests per day.
4. Scope note: aggregate monitoring only.

## SA-03 · Colleges
**Purpose:** Register and maintain the colleges of the university, including 6 Kilo (UC-03, FR-009).

**File:** `SA-03_colleges_list.png`
1. Register college opens the form (SA-04).
2. College table with campus, program count, administrator and status. Missing administrators are shown in red.
3. Reminder of the one-administrator-per-college rule.

## SA-04 · Register / edit college
**Purpose:** Create or edit a college with its programs (UC-03). Shown in its validation-error state.

**File:** `SA-04_register_edit_college.png`
1. Code, campus and names. The system rejects a duplicate code (UC-03 step 3).
2. Programs with level, modality and track; used later by the student form selection (FR-050).
3. Choose to create the College Administrator now (opens SA-06) or later.
4. Cancel / Save college. The save is written to the audit log.

## SA-05 · College detail
**Purpose:** One college: health, administrator, programs.

**File:** `SA-05_college_detail.png`
1. Aggregates only: pending, overdue, offices, accounts.
2. College Administrator card. A missing administrator is highlighted and offers Create (SA-06) or Replace.
3. Programs of the college.
4. Deactivation safety rule.

## SA-06 · Create College Administrator (dialog)
**Purpose:** Create the single administrator account of a college (FR-010).

**File:** `SA-06_create_college_administrator_dialog.png`
1. College is fixed from the previous page.
2. Name and university e-mail; other domains are refused.
3. Role and scope are locked, so this form cannot create a global role.
4. Reminder of the one-per-college rule and Google sign-in.

## SA-07 · Users & Roles
**Purpose:** Find any staff account in the platform and manage its role and status (UC-02, FR-003 to FR-005).

**File:** `SA-07_users_and_roles.png`
1. Assign role opens SA-08.
2. Table of accounts across colleges: role, scope, validity, status. Expired accounts are shown, not deleted.
3. Scope note: students are not managed here; deactivation keeps history.

## SA-08 · Assign role and scope
**Purpose:** Give an account a role with scope and dates (UC-02, FR-004, FR-006).

**File:** `SA-08_assign_role_and_scope.png`
1. Pick the account and the role from the global role list.
2. Scope: global, college, office or university-wide office; the dropdowns below adapt to the choice.
3. Effective dates; the account loses the role automatically afterwards.
4. Plain-language preview of what the role allows and forbids.
5. Warning that conflicting roles cannot be combined (FR-042).
6. Cancel / Save assignment, audited (BR-067).

## SA-09 · Deactivate account (dialog)
**Purpose:** Safe deactivation with visible consequences (FR-005).

**File:** `SA-09_deactivate_account_dialog.png`
1. Consequences: no sign-in, history kept, open tasks flagged to the College Administrator.
2. Reason is mandatory and written to the audit log.
3. Cancel / Deactivate account.

## SA-10 · Roles & Permissions
**Purpose:** Global role templates and what each role may do (FR-011, FR-117).

**File:** `SA-10_roles_and_permissions.png`
1. Rule banner: permissions bind to stable role ids; the System Administrator cannot approve.
2. Permission matrix across the six role families. A red cross marks a permission that is blocked by design.
3. Change control: edits create a new version and are audited.

## SA-11 · Display Titles
**Purpose:** Global naming templates, separated from stable role ids (FR-118 to FR-120).

**File:** `SA-11_display_titles.png`
1. Warning that a title change affects labels only.
2. Table of stable ids with English, Amharic and Afaan Oromoo titles and the number of colleges that override them.
3. Scope note about college-level labels.

## SA-12 · Form Workflows
**Purpose:** The four pilot forms and their workflow versions (UC-28, FR-013).

**File:** `SA-12_form_workflows_list.png`
1. Table of forms with official form number, active version, effective date, number of offices and any draft.
2. Versioning rule: configurable without code change.
3. Official form numbers cannot be reused.

## SA-13 · Workflow editor (Undergraduate)
**Purpose:** Edit offices, order, conditions and scope of a form route (FR-013, FR-121).

**File:** `SA-13_workflow_editor_undergraduate.png`
1. Ordered route: drag handle, office, responsible role, rule, scope, mandatory flag. The Registrar Office is locked as the last step (BR-015).
2. Version data: effective date and change note.
3. Automatic checks (no bypass of a mandatory office, conditional rule present) plus warnings such as colleges without an officer for a step.
4. Save draft or Publish. Publishing opens the confirmation dialog (SA-14).

## SA-14 · Publish workflow version (dialog)
**Purpose:** Confirmation before a route change goes live.

**File:** `SA-14_publish_workflow_version_dialog.png`
1. Effect on new and running requests; the handling of requests in progress is a design assumption to confirm with the university.
2. Warning from the checks, so a college without an officer is noticed before publishing.
3. Cancel / Publish. The version is stored and audited (BR-014, BR-067).

## SA-15 · Cross-College Offices
**Purpose:** Which university-wide offices handle which form tasks for which colleges (UC-45, FR-014).

**File:** `SA-15_cross_college_office_scope.png`
1. Add scope rule: any new cross-college scope must be created explicitly.
2. Rule banner: Kennedy Library is limited by design (BR-037).
3. Scope table by office, form task and colleges covered.
4. Ownership note: the originating college keeps the request.

## SA-16 · Platform Settings (General & uploads)
**Purpose:** Global defaults (UC-29, FR-012).

**File:** `SA-16_platform_settings_general.png`
1. Default language, active calendar and PDF language.
2. Withdrawal deadline and the two-week return limit shown to students.
3. Upload rules: types and size; starting values JPG, PNG, PDF and 5 MB (FR-099).
4. Session inactivity limit, 30 minutes by default (BR-003).
5. Save settings. Changes apply to new records only and are audited.

## SA-17 · Platform Settings (Reminders & escalation)
**Purpose:** Waiting times per office (FR-034 to FR-036, BR-020).

**File:** `SA-17_platform_settings_reminders.png`
1. Per-office reminder and overdue times in days. Colleges see them read-only.
2. E-mail timeliness target and retry limit (BR-065, BR-066).
3. Safety statement: no automatic approval or return.

## SA-18 · Platform Settings (PDF completion record)
**Purpose:** Template of the printable completion record (FR-102, BR-061).

**File:** `SA-18_platform_settings_pdf_template.png`
1. Template version, language and campus logo.
2. Mandatory fields are locked on: reference, form number, approval marks, QR code and hash (BR-061, BR-062).
3. Live preview of the record with sample data.

## SA-19 · Integrations
**Purpose:** Manage only the approved integrations (FR-015).

**File:** `SA-19_integrations.png`
1. Google sign-in: allowed domain and a connection test.
2. E-mail service: sender, failures and a connection test.
3. List of integrations that are out of scope and stay disconnected unless separately approved.

## SA-20 · Data Import
**Purpose:** Load colleges, programs and user data from an AAU export (UC-31, FR-124).

**File:** `SA-20_data_import.png`
1. Choose the dataset.
2. Upload the file; the baseline is a manual import.
3. Validation preview: only @aau.edu.et addresses, no duplicate IDs; errors are listed per row.
4. Import valid rows only. The import is written to the audit log.

## SA-21 · Global Reports
**Purpose:** University-wide aggregate reports (FR-115, UC-27).

**File:** `SA-21_global_reports.png`
1. Export PDF / CSV.
2. Headline figures by period, form and college.
3. Requests per college.
4. Turnaround per college; the slowest is highlighted.
5. Scope note: aggregates only.

## SA-22 · Audit Log
**Purpose:** Append-only trail of status changes, decisions, role, title, scope and handover events (UC-32, BR-067).

**File:** `SA-22_audit_log.png`
1. Export CSV of the filtered view.
2. Rows with time, actor, role, action, target and reason. Includes the administrator's own changes.
3. Immutability note and scope difference for College Administrators.

## SA-23 · Announcements
**Purpose:** Publish deadlines and notices globally or per college (UC-30, FR-123).

**File:** `SA-23_announcements_global.png`
1. New announcement opens the composer (same layout as the College Administrator page).
2. Global list with scope badge, languages and status; college announcements are visible read-only.
3. Audience scope: all colleges or selected colleges, students and/or staff, pinned or scheduled.

## SA-24 · Notification panel (bell open)
**Purpose:** Bell dropdown on every page.

**File:** `SA-24_notification_panel_bell_open.png`
1. Mark all read.
2. Platform events: service degraded, expiring accounts, pending draft workflow, failed imports. Unread items open the related page.
3. View all lists history.

## SA-25 · Profile menu with Sign out
**Purpose:** Avatar menu on every page.

**File:** `SA-25_profile_menu_sign_out.png`
1. My profile, Language, Notification settings, Help & guide.
2. Sign out ends the session and returns to the landing page; the same action is at the bottom of the sidebar.

## SA-26 · My profile
**Purpose:** Profile page (FR-008), same template as every staff role.

**File:** `SA-26_my_profile.png`
1. Photo upload.
2. Locked role and scope.
3. Editable phone, language and notification choices.
4. Sign out and last sign-in.

## SA-ROLES · System Administrator scope
**Purpose:** Boundary of the role for reviewers and testers.

**File:** `SA-ROLES_system_admin_scope_reference.png`
1. Can / Cannot / who does what, each tied to a requirement or business rule.

## SA-MAP · System Administrator interface map
**Purpose:** Navigation modules, screen ids and the order in which a new college is made ready.

**File:** `SA-MAP_system_admin_interface_map.png`
1. Set-up order from college registration to the first student request.
2. Screens grouped by sidebar module, ids match the PNG file names.

## Open points to confirm with the university
- How a newly published workflow version treats requests already in progress (SA-14). The design assumes they keep their current version.
- Per-office reminder and overdue times (SA-17) use 2 and 3 days as sample starting values; real values are still to be agreed.
- Whether a college may have more than one administrator-level account. The documentation says one per college (FR-010); the design follows it.
- Campus names and college list are sample data and must be replaced from the AAU import.
- Certificate-based PDF signatures are not in the first version (BR-063).