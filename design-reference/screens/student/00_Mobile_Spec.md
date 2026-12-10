# AAU Clearance Management System – Student Mobile Design
Viewport 390×844 (iPhone-class), PNG @2x. Same identity as desktop: tricolour stripe, AAU seal, navy/blue palette, red numbered markers.
## Mobile adaptation rules
- Header: burger (opens drawer) · AAU seal + title · bell with badge · avatar. Context chip row (College · Student) with EN/AM/OM.
- Desktop sidebar → slide-in **drawer** (Dashboard, Announcements, Request ▸ 4 forms, Status Tracking, Sign out, Help).
- **Bottom tab bar** on top-level pages: Home · Request · Status · Notices · Me. Hidden inside form flows.
- Forms: one column, 4-segment progress (Step n of 4), route and descriptions in accordions, **sticky action bar** (Back / Next, Save draft, Clear).
- Tables → cards. Dropdown → native pickers; uploads use camera/file picker. Touch targets ≥ 44 px.
- Footer (© 2026 AAU · Office of the Registrar · links · Prototype v0.1) at the end of every page.
- Sign out: drawer bottom and Me tab (red button).

## M-00 · Sign in
**Purpose:** Entry point for students: Google sign-in with university account only.

**File:** `M-00_sign_in.png`
1. Single entry: Google account restricted to the university domain. No password field (BR-001).
2. Full-width 48px touch target.
3. Domain rule + session rule.
4. Language switch available before sign-in.

## M-01 · Dashboard (Home tab)
**Purpose:** Deadlines, current request, shortcuts to the four forms.

**File:** `M-01_dashboard_home_tab.png`
1. Deadline banner at the top: calendar deadline + two-week limit (BR-027).
2. Current request with live progress; opens tracking (M-21).
3. Four shortcuts in a 2×2 grid; mirrors the Request menu.

## M-02 · Navigation drawer (burger open)
**Purpose:** Same modules as desktop sidebar: Dashboard, Announcements, Request (4 forms), Status Tracking; Sign out + Help at the bottom. Replaces the collapsible sidebar.

**File:** `M-02_navigation_drawer_burger_open.png`
1. Deadline banner at the top: calendar deadline + two-week limit (BR-027).
2. Current request with live progress; opens tracking (M-21).
3. Four shortcuts in a 2×2 grid; mirrors the Request menu.
4. User card at the top of the drawer.

## M-03 · Notifications (bell)
**Purpose:** Full-screen notification list.

**File:** `M-03_notifications_bell.png`
1. Full-screen list instead of a dropdown; unread dot; each item opens its request (same text is emailed, BR-064).

## M-04 · Announcements (Notices tab)
**Purpose:** Read university/college notices and deadlines in the chosen language.

**File:** `M-04_announcements_notices_tab.png`
1. Horizontal filter chips (scrollable).

## M-05 · Profile / Me tab (with Sign out)
**Purpose:** Profile, language, notification settings and the Sign out button.

**File:** `M-05_profile_me_tab_with_sign_out.png`
1. Identity header: initials avatar, name, ID, status.
2. Locked fields from the university record.
3. Language and notification channels are the only editable items.
4. Sign out button: ends session and returns to sign-in (M-00).

## M-06 · Language picker (bottom sheet)
**Purpose:** Switch EN / AM / OM.

**File:** `M-06_language_picker_bottom_sheet.png`
1. Identity header: initials avatar, name, ID, status.
2. Locked fields from the university record.
3. Language and notification channels are the only editable items.
4. Sign out button: ends session and returns to sign-in (M-00).
5. Bottom sheet language picker: EN / Amharic / Afaan Oromoo; applies immediately to the student screens.

## M-07 · Request tab – choose form
**Purpose:** Four form types; entry to each flow.

**File:** `M-07_request_tab_choose_form.png`
1. Request tab = the four form types (the expandable Request menu on desktop).

## M-08 · Undergraduate – Step 1 Academic context
**Purpose:** Form description + academic context selection.

**File:** `M-08_undergraduate_step_1_academic_context.png`
1. Searchable dropdowns stacked in one column; college locked (BR-022).
2. Suggested form (BR-021) with accept/switch.
3. Form description collapses into an accordion (right column on desktop).

## M-09 · Undergraduate – Part I
**Purpose:** Part I fields in one column with locked identity data.

**File:** `M-09_undergraduate_part_i.png`
1. Native date picker.
2. Locked identity fields.
3. Reason list; textarea becomes required for “Other”.
4. Single-column Part I; chips for year scroll if needed. 
5. Route preview collapsed to save space; Deadline reminder sits above the buttons.

## M-10 · Undergraduate – Part I (validation errors)
**Purpose:** Error state after tapping Next with empty mandatory fields.

**File:** `M-10_undergraduate_part_i_validation_errors.png`
1. Locked identity fields.
2. Reason list; textarea becomes required for “Other”.
3. Single-column Part I; chips for year scroll if needed. Error state: red border + message under each invalid field; focus jumps to first error (BR-023).
4. Route preview collapsed to save space; Deadline reminder sits above the buttons.

## M-11 · Undergraduate – Part II Offices & documents
**Purpose:** Office list and supporting documents.

**File:** `M-11_undergraduate_part_ii_offices_documents.png`
1. Upload with type/size validation and uploaded-file chips.
2. System-assigned route as a vertical list with status chips.

## M-12 · Undergraduate – Review & submit
**Purpose:** Read-only summary with Edit links, declaration and Submit.

**File:** `M-12_undergraduate_review_submit.png`
1. Mandatory declaration; Submit enabled only when ticked (BR-023).

## M-13 · Submission confirmation
**Purpose:** Confirm success and lead to tracking.

**File:** `M-13_submission_confirmation.png`
1. Success state with reference no., status and first office.

## M-14 · Evening – Part I
**Purpose:** Evening form Part I.

**File:** `M-14_evening_part_i.png`
1. Evening Part I mirrors the paper form: block-letter name, ID, faculty/major, last class date, reason.
2. Route accordion (collapsed).

## M-15 · Graduate – Part I (8-office route expanded)
**Purpose:** Graduate form Part I and long route.

**File:** `M-15_graduate_part_i_8_office_route_expanded.png`
1. Graduate Part I adds degree and trigger (withdrawal vs graduation) which sets the return limit.
2. Route accordion: expanded here to show the longest route (8 offices).

## M-16 · Lost ID – Part I with declaration
**Purpose:** Lost ID Part I and declaration of loss.

**File:** `M-16_lost_id_part_i_with_declaration.png`
1. Lost ID Part I includes the page-2 declaration of loss (bilingual).
2. Route accordion (collapsed).

## M-17 · Lost ID – Part II Payment 1 (police receipt)
**Purpose:** Police receipt upload with camera.

**File:** `M-17_lost_id_part_ii_payment_1_police_receipt.png`
1. Payment 1 instructions (BR-040).
2. Camera / file picker upload (mobile-first).
3. System-assigned route as a vertical list with status chips.

## M-18 · Lost ID – Payment 2
**Purpose:** Bank payment instructions and evidence.

**File:** `M-18_lost_id_payment_2.png`
1. Amount and bank account come from settings; copy-to-clipboard icon for the account (BR-042).
2. Transaction ID stored only on the ID replacement payment (BR-044).

## M-19 · Lost ID – Gate status display
**Purpose:** Student shows own status and police receipt at the gate.

**File:** `M-19_lost_id_gate_status_display.png`
1. Gate display: only the student’s own data; Gate Guard has no account (BR-005, BR-049).
2. Request reference, status and progress.
3. Receipt shown for manual comparison with the paper receipt.

## M-20 · Status Tracking – list (Status tab)
**Purpose:** All requests as cards.

**File:** `M-20_status_tracking_list_status_tab.png`
1. Status filter chips; each request is a card with the action that fits its status.

## M-21 · Request detail – progress
**Purpose:** Route, next step, tabs for details/documents/history.

**File:** `M-21_request_detail_progress.png`
1. Vertical route: approved / current / waiting.
2. Plain-language next step.
3. Disabled until completed.

## M-22 · Returned request – correct & resubmit
**Purpose:** Fix and resubmit to the same office.

**File:** `M-22_returned_request_correct_resubmit.png`
1. Return reason shown verbatim (BR-029).
2. Only the returned items are editable.
3. Reassurance about the resume point.

## M-23 · Completed – download PDF
**Purpose:** Preview and download completion record.

**File:** `M-23_completed_download_pdf.png`
1. PDF preview: reference, approvals, QR.
2. Download + public verification link.

## M-24 · Session timeout (bottom sheet)
**Purpose:** Inactivity sign-out notice.

**File:** `M-24_session_timeout_bottom_sheet.png`
1. Deadline banner at the top: calendar deadline + two-week limit (BR-027).
2. Current request with live progress; opens tracking (M-21).
3. Four shortcuts in a 2×2 grid; mirrors the Request menu.
4. Timeout notice (BR-003).
