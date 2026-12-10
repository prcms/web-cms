# AAU Clearance Management System – Office Roles · Desktop Design
Viewport 1280 px wide, PNG @1x (same as the student set). Same identity as the student screens: tricolour stripe (red/gold/blue), AAU seal, navy sidebar `#12397A`, blue actions `#1D5FB4`, green approve `#15803D`, red return/sign-out `#B91C1C`, Inter font, red numbered markers.

## Shared shell on every office page
- **Header:** burger (collapse sidebar) · AAU seal + “Addis Ababa University / Clearance Management System” · context chip (College · Office) · EN/AM/OM · bell with unread badge · avatar + name menu (My profile, Language, Notification settings, Help, **Sign out**).
- **Sidebar (collapsible):** role modules, red badge for open tasks; bottom: **Sign out**, Help & guide, collapse «.
- **Footer:** © 2026 Addis Ababa University · Office of the Registrar · Clearance Management System · Help & contact ICT · Accessibility · Privacy · Prototype v0.1 · EN.
- **Action bar** on decision pages: Back · Return to student (red outline) · Approve (green). Approve and Return always open a confirm dialog; Return requires a written reason.

## Screen index
| File | Screen |
|---|---|
| `OFF-00_staff_sign_in_landing.png` | Landing / Sign in (shared by staff and students) |
| `OFF-01_access_denied_no_role.png` | Access denied: account without role |
| `OFF-02_officer_dashboard.png` | Office officer · Dashboard (Department Officer example) |
| `OFF-03_task_queue.png` | Office officer · Task queue |
| `OFF-04_task_review_department.png` | Office officer · Task review (Department, Undergraduate) |
| `OFF-05_approve_confirmation_dialog.png` | Office officer · Approve confirmation |
| `OFF-06_return_with_reason_dialog.png` | Office officer · Return with mandatory reason (validation state) |
| `OFF-07_decision_recorded.png` | Office officer · Decision recorded |
| `OFF-08_my_decisions.png` | Office officer · My decisions (history) |
| `OFF-09_announcements.png` | Office officer · Announcements |
| `OFF-10_notification_panel_bell_open.png` | Header · Notification panel |
| `OFF-11_profile_menu_sign_out_avatar_open.png` | Header · Profile menu with Sign out |
| `OFF-12_my_profile.png` | Any staff role · My profile |
| `OFF-13_session_timeout.png` | Any role · Session timeout |
| `LIB-01_college_library_task_review.png` | Library Officer (college) · Task review |
| `ADV-01_faculty_advisor_graduate_review.png` | Faculty Advisor · Graduate task review |
| `KEN-01_kennedy_dashboard.png` | Kennedy Library Officer · Dashboard |
| `KEN-02_kennedy_library_queue.png` | Kennedy Library Officer · Library queue |
| `KEN-03_kennedy_cross_college_review.png` | Kennedy Library Officer · Cross-college task review |
| `KEN-04_kennedy_staff_and_queue_admin.png` | Kennedy Library Administrator · Staff & queue |
| `CP-01_campus_police_dashboard_queue.png` | Campus Police Officer · Dashboard & verification queue |
| `CP-02_verify_police_receipt.png` | Campus Police Officer · Verify Payment 1 receipt |
| `CP-03_return_receipt_dialog.png` | Campus Police Officer · Return receipt with reason |
| `CP-04_campus_police_access_log.png` | Campus Police Officer · My access log |
| `REG-01_registrar_dashboard.png` | Registrar Officer · Dashboard |
| `REG-02_registrar_task_queue.png` | Registrar Officer · Task queue |
| `REG-03_registrar_review_ready_to_approve.png` | Registrar Officer · Review (ready to approve) |
| `REG-04_registrar_review_blocked.png` | Registrar Officer · Review (blocked by earlier office) |
| `REG-05_registrar_lost_id_payment2.png` | Registrar Officer · Lost ID Payment 2 verification |
| `REG-06_registrar_approval_completed.png` | Registrar Officer · Approval recorded and completed |
| `REG-07_registrar_completed_records.png` | Registrar Officer · Completed records (search & export) |
| `REG-08_registrar_record_detail.png` | Registrar Officer · Completed record detail & cross-check |
| `OFF-ROLES_office_role_matrix.png` | Reference · Office role matrix |
| `OFF-MAP_interface_map.png` | Reference · Interface map |

## OFF-00 · Landing / Sign in (shared by staff and students)
**Purpose:** Single entrance. Google sign-in restricted to the university domain; role decides where the user lands.

**File:** `OFF-00_staff_sign_in_landing.png`
1. Continue with Google: the only action. No password, no registration link (BR-001, FR-002).
2. Domain and session rule: @aau.edu.et only, 30-minute inactivity limit (BR-003).
3. Role-based landing table. Roles are assigned by administrators, never self-selected (FR-004).
4. Language switch EN / AM / OM available before sign-in (FR-125).
5. Footer links: public QR verification page (UI-09, no login) and ICT help.

## OFF-01 · Access denied: account without role
**Purpose:** Safe dead-end for unassigned, deactivated or expired accounts.

**File:** `OFF-01_access_denied_no_role.png`
1. Explains exactly why access is refused; reveals no data (BR-002).
2. Lists the other triggers so support staff know the page is shared.
3. Next step is a person (College Administrator), not a retry loop. No sign-out chrome because no session role exists.

## OFF-02 · Office officer · Dashboard (Department Officer example)
**Purpose:** Home after sign-in: what needs action now, scope reminder, announcements.

**File:** `OFF-02_officer_dashboard.png`
1. Overdue banner driven by the configurable waiting time (FR-034, FR-036).
2. Four KPIs: pending, overdue, returned awaiting student, approved this month.
3. Short queue preview with the oldest first; Review opens the task page directly.
4. Scope card makes data minimisation visible: office, college, form types.
5. Latest university and college announcements (FR-123). Same dashboard pattern is reused by every office with its own office name and form types.

## OFF-03 · Office officer · Task queue
**Purpose:** All tasks assigned to the officer’s office, with status tabs and search.

**File:** `OFF-03_task_queue.png`
1. Search by reference, official form number or student; filters for form and waiting time (FR-106).
2. Table of tasks only for this office, form type and scope (FR-028, FR-029). Overdue in red.
3. Resubmitted tasks are flagged and come back to the same office, never skip it (BR-032).

## OFF-04 · Office officer · Task review (Department, Undergraduate)
**Purpose:** The working page of every officer: read the minimum data, open documents, tick the helper checklist, approve or return.

**File:** `OFF-04_task_review_department.png`
1. Request information limited to what the Department check needs (BR-069).
2. Supporting documents open in a viewer; every file version is kept (FR-101, FR-071).
3. Helper checklist for the manual check. Not enforced by the system and never auto-decides.
4. Read-only route status: earlier offices as Approved / Pending / Returned only (FR-029, BR-030).
5. Request header: reference, official form number (FR-049), received time, waiting time.
6. History of this task for context.
7. Sticky action bar: Back, Return to student, Approve task. Both decisions open a confirm dialog; only the assigned officer sees them (FR-032).

## OFF-05 · Office officer · Approve confirmation
**Purpose:** Final confirmation before an irreversible approval.

**File:** `OFF-05_approve_confirmation_dialog.png`
1. States the consequence: which office receives the task and who is notified.
2. Shows exactly how the decision is stamped: officer, office, time. A substitute would be shown as “Acting for …” (BR-019).
3. Cancel keeps the task pending; Confirm records the approval and activates the next stage (UC-14).

## OFF-06 · Office officer · Return with mandatory reason (validation state)
**Purpose:** Return dialog showing the empty-reason error.

**File:** `OFF-06_return_with_reason_dialog.png`
1. Reason is mandatory; the empty state blocks the button and shows the rule (FR-031, BR-029).
2. Officer marks which items the student must fix so the student form unlocks only those (FR-076).
3. Return and Cancel; returning records actor, time and reason and marks the task and request RETURNED (UC-15).

## OFF-07 · Office officer · Decision recorded
**Purpose:** Feedback page after approve or return, with fast path to the next task.

**File:** `OFF-07_decision_recorded.png`
1. Success banner states the new location of the request.
2. Shows what the system did: record, next task, notification, audit entry.
3. Open next task keeps the officer moving; Back to queue otherwise. (A return shows the same page in orange.)

## OFF-08 · Office officer · My decisions (history)
**Purpose:** Personal history of approvals and returns, read-only.

**File:** `OFF-08_my_decisions.png`
1. Searchable, filterable list; View opens the read-only task page with the stored reason.
2. Substitute decisions are labelled; records cannot be edited or deleted (BR-068).

## OFF-09 · Office officer · Announcements
**Purpose:** Read-only list of university and college notices.

**File:** `OFF-09_announcements.png`
1. Filter chips: All, University, College, Unread.
2. Pinned deadline announcement with the calendar withdrawal deadline (FR-122).
3. Scope badge shows who published it; language follows the EN/AM/OM switch (FR-125).

## OFF-10 · Header · Notification panel
**Purpose:** Bell dropdown available on every office page.

**File:** `OFF-10_notification_panel_bell_open.png`
1. Mark all read.
2. Unread items open the related task; View all lists history. Email copy goes out too (BR-064). Events: new task, resubmission, reminder/overdue, announcement.

## OFF-11 · Header · Profile menu with Sign out
**Purpose:** Avatar menu with the Sign out button available on every page.

**File:** `OFF-11_profile_menu_sign_out_avatar_open.png`
1. My profile, Language (EN/AM/OM), Notification settings, Help & guide.
2. Sign out ends the session and returns to the landing page. The same action sits at the bottom of the sidebar.

## OFF-12 · Any staff role · My profile
**Purpose:** Profile page (FR-008). Same template for all office roles.

**File:** `OFF-12_my_profile.png`
1. Photo upload (only editable identity item).
2. Locked block: name, email, role, office, college, scope, validity. Changed only by administrators (BR-004).
3. Editable: phone, language, notification channels and digest.
4. Sign out button and last-sign-in info.

## OFF-13 · Any role · Session timeout
**Purpose:** Inactivity sign-out notice.

**File:** `OFF-13_session_timeout.png`
1. Explains the 30-minute rule and clarifies that unconfirmed actions were not applied; Sign in again returns to the landing page and then to the same task.

## LIB-01 · Library Officer (college) · Task review
**Purpose:** Review page for the college Library Office (Undergraduate and Evening).

**File:** `LIB-01_college_library_task_review.png`
1. Minimum student data only; the reason for withdrawal is not needed and is not shown.
2. Manual book-check checklist. The librarian checks borrowed books by hand; the system only records the decision.
3. Optional internal note for the Library Office.
4. Route status, earlier offices approved, read-only.
5. Request header with reference and waiting time.
6. Jurisdiction rule: own college only; 6 Kilo colleges are served by Kennedy Library.
7. Action bar: Return to student / Approve task (same dialogs as OFF-05 and OFF-06).

## ADV-01 · Faculty Advisor · Graduate task review
**Purpose:** First office of the Evening and Graduate routes. The same layout serves the Faculty Associate Dean (GSR).

**File:** `ADV-01_faculty_advisor_graduate_review.png`
1. Graduate-specific fields: degree level, withdrawal vs graduation trigger (sets the return limit), thesis status.
2. Advisor checklist mirrors the paper form (advisor notification for voluntary withdrawal).
3. Longest route (8 offices) shown read-only so the advisor knows what follows.
4. Request header. Return and Approve use the same confirm dialogs as every office.

## KEN-01 · Kennedy Library Officer · Dashboard
**Purpose:** Home of the dual-scope library office.

**File:** `KEN-01_kennedy_dashboard.png`
1. KPIs split by scope: local vs cross-college Graduate vs cross-college Lost ID, plus overdue.
2. Queue by scope bars so the officer sees both responsibilities at once.
3. Plain statement of the two functions and the limit of scope (BR-035, BR-037, FR-046).

## KEN-02 · Kennedy Library Officer · Library queue
**Purpose:** One queue, each task labelled Local or Cross-college.

**File:** `KEN-02_kennedy_library_queue.png`
1. Search and filters including owning college (FR-106).
2. Scope pill on every row; the officer always knows which function applies (UC-21a / UC-21b).

## KEN-03 · Kennedy Library Officer · Cross-college task review
**Purpose:** Review a Graduate library task for a student of another college.

**File:** `KEN-03_kennedy_cross_college_review.png`
1. Banner: owner college is kept; Kennedy does not become the student’s administrator.
2. Minimum data and a visible Scope tag.
3. Manual book check checklist.
4. Read-only 8-office graduate route.

## KEN-04 · Kennedy Library Administrator · Staff & queue
**Purpose:** Manage Kennedy officers and distribute tasks.

**File:** `KEN-04_kennedy_staff_and_queue_admin.png`
1. Scope warning: no global or college admin powers.
2. Officer table with workload, turnaround, leave/substitute status; Assign and Substitute actions (FR-027, FR-035).
3. Unassigned task assignment with workload auto-balance.
4. Substitute naming with period; recorded in history.

## CP-01 · Campus Police Officer · Dashboard & verification queue
**Purpose:** Home for Lost ID Payment 1 verification (read-only task view).

**File:** `CP-01_campus_police_dashboard_queue.png`
1. Privacy notice: all views of photos and identity data are logged.
2. KPIs: to verify, returned, verified, views logged today.
3. Queue of Lost ID requests whose earlier offices (Student Services, Kennedy Library, Student Business Affairs) have approved.

## CP-02 · Campus Police Officer · Verify Payment 1 receipt
**Purpose:** Open the police receipt, compare, approve or return.

**File:** `CP-02_verify_police_receipt.png`
1. Identity data is minimal; the photo opens only on request and the view is logged.
2. Receipt viewer with the details typed by the student (FR-063, FR-100).
3. Manual comparison checklist; no automatic verification.
4. Route status read-only.
5. Scope reminder: Payment 1 only; Payment 2 belongs to the Registrar.

## CP-03 · Campus Police Officer · Return receipt with reason
**Purpose:** Return dialog for Payment 1 evidence.

**File:** `CP-03_return_receipt_dialog.png`
1. Reason is mandatory; student sees the text verbatim.
2. Chooses what to replace; old file preserved as an earlier version.

## CP-04 · Campus Police Officer · My access log
**Purpose:** Transparency page for logged views.

**File:** `CP-04_campus_police_access_log.png`
1. Policy statement: logging cannot be edited.
2. Personal log: time, item (photo or receipt), request, student. Administrators can read all logs through the audit view.

## REG-01 · Registrar Officer · Dashboard
**Purpose:** Home of the last office in every route.

**File:** `REG-01_registrar_dashboard.png`
1. KPIs: ready, waiting, Lost ID Payment 2, completed this month.
2. Table of Registrar-stage requests with the earlier offices as dots (green = approved).
3. Scope reminder: last office, not College Administrator.
4. Forms handled: all four, Lost ID with the extra payment check.

## REG-02 · Registrar Officer · Task queue
**Purpose:** Queue with prior-approval progress per request.

**File:** `REG-02_registrar_task_queue.png`
1. Search by reference or official form number for cross-checking (FR-106).
2. Earlier-office dots, state Ready or Waiting.
3. Rule note: approval disabled until all mandatory earlier tasks are approved.

## REG-03 · Registrar Officer · Review (ready to approve)
**Purpose:** Final operational approval of an Undergraduate request.

**File:** `REG-03_registrar_review_ready_to_approve.png`
1. Request details and official form number.
2. Read-only table of every preceding approval with date (UC-44, FR-039).
3. System check passed; officer ticks the Registrar check.
4. Route status with the Registrar as the last stage.
5. Explains what happens after approval (completion record, hand-over).
6. Return incomplete request and Approve are both available.

## REG-04 · Registrar Officer · Review (blocked by earlier office)
**Purpose:** Blocked state: approval disabled while the Library task is pending.

**File:** `REG-04_registrar_review_blocked.png`
1. Red system-check message states the exact rule (BR-028, BR-050).
2. Approve is disabled; Return incomplete request stays possible for missing or inconsistent items (FR-040).

## REG-05 · Registrar Officer · Lost ID Payment 2 verification
**Purpose:** Registrar verifies the ID replacement fee evidence.

**File:** `REG-05_registrar_lost_id_payment2.png`
1. Request information.
2. Payment 1 summarised only; Campus Police owns it, Registrar never re-verifies it.
3. Receipt viewer with expected fee and account taken from settings; transaction ID stored only on this payment (BR-044).
4. Checklist for the manual comparison.
5. Route with Campus Police approved.

## REG-06 · Registrar Officer · Approval recorded and completed
**Purpose:** Confirmation after the final approval.

**File:** `REG-06_registrar_approval_completed.png`
1. Success banner: request COMPLETED.
2. Steps recorded: approval, PDF with QR and hash, filing with the College Administrator, notifications.
3. Open record, download PDF, back to queue.

## REG-07 · Registrar Officer · Completed records (search & export)
**Purpose:** Search and export within the college scope (UC-37).

**File:** `REG-07_registrar_completed_records.png`
1. Search by unique reference, official form number or student; period and form filters.
2. Table with integrity check from the stored hash (FR-104); Open and PDF actions; bulk export PDF/CSV.
3. Boundary note: own college only; central transfer belongs to the College Administrator.

## REG-08 · Registrar Officer · Completed record detail & cross-check
**Purpose:** One completed record with approvals, history and PDF.

**File:** `REG-08_registrar_record_detail.png`
1. Reference and official form number together for cross-checking (FR-049, FR-106).
2. Approval marks: office, approver, date as printed in the PDF.
3. Full history including earlier return, kept unchanged (BR-033).
4. PDF preview with QR and Download; integrity from the stored hash.
5. Link to the public verification page (UC-25).

## OFF-ROLES · Reference · Office role matrix
**Purpose:** Twelve office roles, forms, check and data visibility.

**File:** `OFF-ROLES_office_role_matrix.png`
1. Each row reuses the same page pattern (queue, review, decision) with its own checklist and fields.

## OFF-MAP · Reference · Interface map
**Purpose:** Nine interfaces and where each role lands.

**File:** `OFF-MAP_interface_map.png`
1. Every user enters through one landing page; the role sends them to their own home.
