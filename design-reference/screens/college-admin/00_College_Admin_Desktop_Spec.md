# AAU Clearance Management System – College Administrator · Desktop Design
Viewport 1280 px wide, PNG @1x. Same identity as the student and office sets: tricolour stripe (red/gold/blue), AAU seal, navy sidebar `#12397A`, blue actions `#1D5FB4`, green approve/ok `#15803D`, red return/sign-out `#B91C1C`, Inter font, red numbered markers.

## Scope of this set
- **UI-03 College Administrator Interface** (CA-01 to CA-04, CA-12 to CA-23), **UI-04 Office Management Interface** (CA-05 to CA-11) and **UI-08 Central Records Archive Interface** (CAC-01 to CAC-05, only for the 6 Kilo College Administrator).
- Landing, access denied and session timeout are shared with the office set and are copied into `04_shared_pages_reused/` unchanged.
- Sample data is synthetic (College of Natural and Computational Sciences, 8 Dec 2026).

## Shared shell on every college-administrator page
- **Header:** burger (collapse sidebar) · AAU seal + “Addis Ababa University / Clearance Management System” · context chip (College · College Administrator) · EN/AM/OM · bell with unread badge · avatar + name menu (My profile, Language, Notification settings, Help, **Sign out**).
- **Sidebar (collapsible), grouped:** SUPERVISE (Dashboard, College Requests) · OFFICES & PEOPLE (Offices, Staff & Assignments) · RECORDS (Completed Records, Record Transfer, Handover Log) · COLLEGE (Reports, Announcements, College Settings). The 6 Kilo College Administrator gets one extra group, CENTRAL RECORDS ARCHIVE (Incoming Transfers, Central Archive Search, Verify a Record). Bottom: **Sign out**, Help & guide, collapse «.
- **Footer:** © 2026 Addis Ababa University · Office of the Registrar · Clearance Management System · Help & contact ICT · Accessibility · Privacy · Prototype v0.1 · EN.
- **Rules visible in the design:** the administrator supervises but never approves or returns an office task (BR-009, BR-012); scope is the own college only (FR-022); history and handover records are never editable (BR-033, BR-057).

## Screen index
| File | Screen |
|---|---|
| `CA-01_college_console_dashboard.png` | College Administrator · Dashboard (College console) |
| `CA-02_college_requests_monitor.png` | College Administrator · College Requests (monitoring) |
| `CA-03_request_detail_supervisor_view.png` | College Administrator · Request detail (supervisor view) |
| `CA-04_overdue_tasks_escalations.png` | College Administrator · Overdue tasks & escalations |
| `CA-05_reassign_task_dialog.png` | College Administrator · Reassign task (dialog) |
| `CA-06_offices_list.png` | College Administrator · Offices (Office Management) |
| `CA-07_create_edit_office_form.png` | College Administrator · Create / edit office |
| `CA-08_office_detail_performance.png` | College Administrator · Office detail & performance |
| `CA-10_staff_and_assignments.png` | College Administrator · Staff & Assignments |
| `CA-09_create_officer_account_dialog.png` | College Administrator · Create officer account (dialog) |
| `CA-11_name_substitute_dialog.png` | College Administrator · Name a substitute (dialog) |
| `CA-12_completed_records_college.png` | College Administrator · Completed Records (search & export) |
| `CA-13_completed_record_review.png` | College Administrator · Review completed record |
| `CA-14_record_transfer_eligibility.png` | College Administrator · Record Transfer (eligibility) |
| `CA-15_transfer_confirmation_dialog.png` | College Administrator · Confirm transfer (dialog) |
| `CA-16_handover_log.png` | College Administrator · Handover Log |
| `CA-17_reports.png` | College Administrator · Reports |
| `CA-18_announcements_college.png` | College Administrator · Announcements |
| `CA-19_compose_announcement.png` | College Administrator · Compose announcement |
| `CA-20_college_settings.png` | College Administrator · College Settings |
| `CA-21_notification_panel_bell_open.png` | College Administrator · Notification panel (bell open) |
| `CA-22_profile_menu_sign_out.png` | College Administrator · Profile menu with Sign out |
| `CA-23_my_profile.png` | College Administrator · My profile |
| `CAC-01_central_incoming_transfers.png` | 6 Kilo College Administrator · Incoming Transfers (Central Records) |
| `CAC-02_central_receive_review_transfer.png` | 6 Kilo College Administrator · Review transfer |
| `CAC-03_central_acknowledge_dialog.png` | 6 Kilo College Administrator · Acknowledge receipt (dialog) |
| `CAC-04_central_archive_search.png` | 6 Kilo College Administrator · Central Archive Search |
| `CAC-05_central_verify_record.png` | 6 Kilo College Administrator · Verify a record |
| `CA-ROLES_college_admin_scope_reference.png` | Reference · College Administrator scope |
| `CA-MAP_college_admin_interface_map.png` | Reference · College Administrator interface map & record flow |

## CA-01 · Dashboard (College console)
**Purpose:** Home after sign-in. Answers three questions at once: what is stuck, how are my offices doing, and what must I file or hand over.

**File:** `CA-01_college_console_dashboard.png`
1. Escalation banner: shown only when a task passed the configurable waiting time and was escalated to the College Administrator (FR-036, BR-020).
2. Five KPIs for the own college only: in review, overdue, returned to student, completed this month, ready for transfer review (FR-022).
3. Office performance table: pending requests, average turnaround and returned requests per office (FR-023).
4. Completed requests received from the Registrar Office (FR-025, FR-041). Review opens the record; no approval is required (UC-38, BR-053).
5. Handover reminder for graduated undergraduate files (FR-084, BR-055). Leads to Record Transfer.
6. Latest university and college announcements with a Manage link (FR-123).

## CA-02 · College Requests (monitoring)
**Purpose:** Follow every clearance request of the college and no request of another college (FR-022, UC-39).

**File:** `CA-02_college_requests_monitor.png`
1. Search by reference, official form number or student, plus form, office and period filters (FR-106). Official form number lets staff cross-check a printed form.
2. Status tabs with counts. Overdue rows are tinted red in the Waiting and Status columns; Returned shows requests waiting for the student.
3. Route progress dots: one dot per office on that form's route, so the longest Graduate route shows eight.
4. Boundary note: the administrator supervises; approval and return belong to office officers (BR-009).

## CA-03 · Request detail (supervisor view)
**Purpose:** Read-only look at one request with the supervisor actions needed to unblock it.

**File:** `CA-03_request_detail_supervisor_view.png`
1. Header: reference, official form number, status, current office and waiting time against the limit.
2. Request information, limited to the college scope (FR-022).
3. Route status with officer, decision and time for every office, including pending and not started offices.
4. Supervisor actions: remind, reassign inside the same office, or name a substitute (FR-027, FR-035). None of them is an approval.
5. Escalation log: reminder, overdue marking and your notification (FR-036, BR-020).
6. Boundary: the administrator never decides for an office; a substitute does, and history shows "Acting for" (BR-019).

## CA-04 · Overdue tasks & escalations
**Purpose:** Single working list for tasks that passed their waiting time (FR-036).

**File:** `CA-04_overdue_tasks_escalations.png`
1. Read-only rule card: waiting times belong to the System Administrator, so a college cannot silently lengthen them.
2. Table of overdue tasks with officer, waited vs limit and how many reminders were sent. Actions depend on who owns the office.
3. Cross-college tasks at Kennedy Library offer Remind only; the request stays owned by the originating college (FR-047).

## CA-05 · Reassign task (dialog)
**Purpose:** Move a pending task to another officer of the same office. Task status and the route do not change.

**File:** `CA-05_reassign_task_dialog.png`
1. Task summary: current holder and waiting time.
2. Officer list is limited to officers of the same office, with open tasks and average turnaround to balance the load (FR-027).
3. Optional note appears in the new officer's notification and the history.
4. Cancel keeps the task as is. Reassign records actor, old and new officer and time; both officers are notified.

## CA-06 · Offices (Office Management)
**Purpose:** Create and maintain the offices of the college (UI-04, UC-04, FR-019).

**File:** `CA-06_offices_list.png`
1. Create office opens the form (CA-07).
2. Offices the administrator manages: type, forms handled, officer count, status. Edit and Deactivate per row.
3. University-wide offices (Student Services, Finance, Bookstore, Police, Kennedy Library, etc.) are shown read-only; they are configured by the System Administrator.
4. Role-separation reminder: Registrar Office is an ordinary office under the College Administrator.

## CA-07 · Create / edit office
**Purpose:** Form used for both creating and editing an office of the college (UC-04).

**File:** `CA-07_create_edit_office_form.png`
1. Office type decides which fields apply, for example Department is needed only for Department Offices.
2. Display titles in English, Amharic and Afaan Oromoo. The stable role id never changes (BR-004, FR-118).
3. Forms handled. Graduate and Lost ID library checks are locked because they go to Kennedy Library (BR-036).
4. Officers: add existing or create a new account (opens the create officer dialog, CA-09).
5. Summary of what saving does, plus effective date and status.
6. Cancel / Save office. Registrar Office saves with the same form; it never grants College Administrator rights (FR-042).

## CA-08 · Office detail & performance
**Purpose:** One office: who works there, how loaded they are, how fast they are (FR-023, FR-027).

**File:** `CA-08_office_detail_performance.png`
1. Header with office name, scope sentence, status, Edit and Deactivate.
2. Four KPIs: pending, average turnaround, returned, officers.
3. Officer table with open tasks, turnaround, leave/substitute status, Assign and Substitute actions.
4. Weekly turnaround trend so slow weeks are visible.
5. Safety rule: an office with open tasks cannot be deactivated.

## CA-10 · Staff & Assignments
**Purpose:** Manage officers and distribute work across the offices of the college (UC-40, FR-027).

**File:** `CA-10_staff_and_assignments.png`
1. Search/filters and the Create officer account button (opens CA-09).
2. Officer table across offices with open tasks, turnaround, leave state and Assign / Substitute actions (BR-009).
3. Unassigned tasks with a dropdown per task and Auto-balance workload.
4. Active substitutes with period; history records both the substitute and the office role (BR-019).

## CA-09 · Create officer account (dialog)
**Purpose:** Create the account of an office officer (FR-020, FR-021).

**File:** `CA-09_create_officer_account_dialog.png`
1. Name and @aau.edu.et email; the domain rule is validated.
2. Office assignment (dropdown of the college offices).
3. Role and scope are derived from the office and shown locked, so the administrator cannot grant extra powers.
4. Validity period; accounts expire automatically afterwards.
5. Invitation note: first Google sign-in activates the account.
6. Cancel / Create account.

## CA-11 · Name a substitute (dialog)
**Purpose:** Delegate an absent officer's tasks for a stated period (UC-34, BR-019, FR-035).

**File:** `CA-11_name_substitute_dialog.png`
1. Absent officer selector.
2. Substitute selector, limited to officers of the same office.
3. Period: tasks revert automatically at the end date.
4. Preview of how decisions will be stamped in history: substitute and office role.
5. Cancel / Save substitute. A note reminds that the Registrar has not yet confirmed the practice (FR-035).

## CA-12 · Completed Records (search & export)
**Purpose:** The college archive: every completed request of the college (UC-37, FR-025, FR-026).

**File:** `CA-12_completed_records_college.png`
1. Search by reference, official form number or student, with period and filing filters (FR-106).
2. Table with the integrity check from the stored hash (FR-104) and the college-record state: New, Filed, Ready for transfer, Transferred. Bulk export PDF/CSV within scope.
3. Boundary: only undergraduate records are eligible for central transfer; the rest remain with the college.

## CA-13 · Review completed record
**Purpose:** College-level review and filing of one completed request (UC-38, FR-025).

**File:** `CA-13_completed_record_review.png`
1. Header: unique reference and official form number together, COMPLETED status.
2. Approval marks: office, approver and date exactly as in the PDF.
3. Full history including earlier returns; history is never edited (BR-033).
4. College actions: mark as filed (if configured), download PDF, open the public verification page (UC-25).
5. Transfer eligibility card with the reason when not eligible (BR-054, BR-055, UC-49).
6. PDF preview with QR and integrity status from the stored hash.

## CA-14 · Record Transfer (eligibility)
**Purpose:** Choose the graduated undergraduate files to send to central records (UC-49, UC-22).

**File:** `CA-14_record_transfer_eligibility.png`
1. Recipient banner: direct to the 6 Kilo College Administrator, never via the 6 Kilo Registrar Office.
2. Table of completed undergraduate records with graduation date and due date of the two-week handover period (FR-084).
3. Transfer selected opens the confirmation dialog (CA-15).
4. Four eligibility checks per row; a row is selectable only when all are green. Evening, Graduate and Lost ID never appear here (BR-058).

## CA-15 · Confirm transfer (dialog)
**Purpose:** Last confirmation before an eligible batch is sent (UC-22).

**File:** `CA-15_transfer_confirmation_dialog.png`
1. List of records in the batch.
2. Recipient and sender are stated explicitly so nothing is sent to the wrong function.
3. Consequence: status SENT, custody TRANSFER_PENDING until acknowledged (UC-22 postcondition).
4. Cancel keeps the records in the eligible list; Confirm creates the transfer record with reference, date and time (FR-086).

## CA-16 · Handover Log
**Purpose:** Audit trail of every administrative handover (FR-111).

**File:** `CA-16_handover_log.png`
1. Search/filter by transfer reference, record reference, student, status and period.
2. Transfers with status Sent, Acknowledged or Returned (with the recipient's reason and a Fix & resend action). A second tab lists receipts from the Registrar Office.
3. Immutability note: handover records are permanent (BR-057).

## CA-17 · Reports
**Purpose:** Pending requests, turnaround and returned requests for the college, with export (UC-27, FR-114).

**File:** `CA-17_reports.png`
1. Export PDF / CSV within the permitted scope.
2. Headline figures for the selected period, form and office.
3. Turnaround by office; the slowest office is highlighted so it can be supervised.
4. Returned requests by office, to spot recurring document problems.
5. Scope note: college data only.

## CA-18 · Announcements
**Purpose:** Publish and manage college notices; university notices are visible but read-only (FR-123, FR-122).

**File:** `CA-18_announcements_college.png`
1. New announcement opens the compose page (CA-19).
2. Filter chips: All, University, College, Drafts & scheduled.
3. Pinned university deadline announcement; the college cannot edit it.
4. College announcements with scope badge, audience, language coverage, status and actions.

## CA-19 · Compose announcement
**Purpose:** Create a college announcement in the three system languages.

**File:** `CA-19_compose_announcement.png`
1. Category (Notice, Deadline, ...) and locked scope: a college administrator can publish only for the own college.
2. Language tabs with a warning for missing translations (FR-125).
3. Message body.
4. Audience (students, staff) and publishing options: now, scheduled, pinned.
5. Live preview of what the student sees.
6. Cancel / Save draft / Publish.

## CA-20 · College Settings
**Purpose:** Only the college-level settings the proposal allows (FR-024, FR-118).

**File:** `CA-20_college_settings.png`
1. College profile is read-only; the administrator manages the permitted settings of the own college only (FR-018).
2. Display labels, for example College Administrator shown as College Registrar.
3. Lost ID replacement fee, receiving account and payment instructions.
4. Locked list of items that stay with the System Administrator, so scope limits are visible.
5. Save / Cancel.

## CA-21 · Notification panel (bell open)
**Purpose:** Bell dropdown available on every page; the same events are emailed (BR-064).

**File:** `CA-21_notification_panel_bell_open.png`
1. Mark all read.
2. Administrator events: overdue task, completed request received, transfer acknowledged, transfer returned, announcement. Unread items are tinted and open the related page.
3. View all lists the full history.

## CA-22 · Profile menu with Sign out
**Purpose:** Avatar menu available on every page.

**File:** `CA-22_profile_menu_sign_out.png`
1. My profile, Language, Notification settings, Help & guide.
2. Sign out ends the session and returns to the landing page. The same action sits at the bottom of the sidebar.

## CA-23 · My profile
**Purpose:** Profile page (FR-008). Same template as every staff role.

**File:** `CA-23_my_profile.png`
1. Photo upload, the only editable identity item.
2. Locked block: name, email, role, college, scope and validity. Changed only by the System Administrator (BR-004).
3. Editable: phone, language and notification choices.
4. Sign out button and last sign-in information.

## CAC-01 · Incoming Transfers (Central Records)
**Purpose:** Home of the central records custodian (UI-08, UC-23). Visible only to the 6 Kilo College Administrator.

**File:** `CAC-01_central_incoming_transfers.png`
1. Scope banner: archive of transferred records only; no approval authority over other colleges (FR-090).
2. KPIs: awaiting acknowledgement, archived, returned, retrievals.
3. Queue of transfers sent by originating College Administrators.
4. Boundary note: Registrar Office of 6 Kilo is never an intermediary.

## CAC-02 · Review transfer
**Purpose:** Check completeness and acknowledge or return a transfer (UC-23, FR-087).

**File:** `CAC-02_central_receive_review_transfer.png`
1. Transfer information: college, sender, date, number of files, status.
2. List of files, each openable for review.
3. Completeness checklist (helper only; the decision stays with the custodian).
4. Acknowledge receipt or Return to sender with a mandatory reason.

## CAC-03 · Acknowledge receipt (dialog)
**Purpose:** Confirmation before the record joins the central archive.

**File:** `CAC-03_central_acknowledge_dialog.png`
1. Consequences stated: status, archive, notification.
2. Stamp of how the acknowledgement is recorded (FR-086).
3. Cancel / Confirm acknowledgement.

## CAC-04 · Central Archive Search
**Purpose:** Retrieve archived undergraduate records for alumni and historical checks (UC-33).

**File:** `CAC-04_central_archive_search.png`
1. Scope banner: transferred records only.
2. Search and filters: college, graduation year.
3. Results with integrity status; Open and PDF.
4. Access note: opening and downloading is logged; other forms are not archived centrally.

## CAC-05 · Verify a record
**Purpose:** Check a record against its completion reference and details (FR-089).

**File:** `CAC-05_central_verify_record.png`
1. Input: completion reference and optional student ID.
2. Result card: details, integrity from the stored hash and archive state.
3. Note separating staff verification from the public QR verification page.

## CA-ROLES · College Administrator scope
**Purpose:** One-page boundary of the role for reviewers and testers.

**File:** `CA-ROLES_college_admin_scope_reference.png`
1. Can / Cannot / authority levels, each point tied to a requirement or business rule.

## CA-MAP · College Administrator interface map & record flow
**Purpose:** Navigation modules, screen ids and the handover path of a record.

**File:** `CA-MAP_college_admin_interface_map.png`
1. Record flow from student to central archive.
2. Screens grouped by sidebar module, with ids matching the PNG file names.

## Open points to confirm with the university (carried from the documentation)
- Whether the College Administrator gives a separate final acknowledgement per form, or only receives and maintains the record (BR-052). CA-13 shows “Mark as filed” as a configurable action.
- Exact handover period after graduation (BR-055). CA-14 uses the two-week operational timeline and says it is still to be reconfirmed.
- Registrar acceptance of the substitute practice (FR-035). CA-11 shows the pending note.
- Missing-translation behaviour in announcements (CA-19) is a design assumption: fall back to English.
- Which offices a college creates itself versus university-wide offices configured by the System Administrator (CA-06) follows FR-019, FR-043 and BR-036 and should be validated with the College Administrators.