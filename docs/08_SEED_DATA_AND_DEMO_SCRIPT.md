# 08_SEED_DATA_AND_DEMO_SCRIPT: synthetic seed scenario and 10-minute demo

Read with `00_OVERVIEW.md`, `03_DATABASE_SCHEMA.sql`, and `04_openapi.yaml`. **All data is synthetic (fake names, IDs, emails, and receipts — BR-070).** Every date is computed relative to `RUN_DATE` (the date `npm run seed` runs, in UTC) so demos and tests never go stale.

## 1. Seeded organisation and configuration (`backend/src/seed/`)

### 1.1 Colleges, campuses, departments, programs
| Code | College name | Campus | Departments | Programs (Level · Modality) |
|---|---|---|---|---|
| `CNCS` | College of Natural and Computational Sciences | `Arat Kilo` | Information Science, Computer Science | Information Science (UG · Regular), Information Science (UG · Evening), Information Science (GR · Regular, Thesis) |
| `CSS` | College of Social Sciences | `6 Kilo` *(seed; 6 Kilo list to confirm)* | Sociology | Sociology (UG · Regular), Sociology (GR · Regular) |
| `LAW` | School of Law | `6 Kilo` *(seed; 6 Kilo list to confirm)* | Law | LLB Law (UG · Regular) |

### 1.2 Offices
- **Cross-college (`scope_type = CROSS_COLLEGE`, `college_id = NULL`):** `Kennedy Library` (`LIBRARY`) with `cross_college_scope` rows:
  - `(GRADUATE, LIBRARY, ALL_COLLEGES)`
  - `(LOST_ID, LIBRARY, ALL_COLLEGES)`
  - `(UNDERGRADUATE, LIBRARY, CAMPUS = '6 Kilo')`
  - `(EVENING, LIBRARY, CAMPUS = '6 Kilo')`
- **College offices (`CNCS`):** `Department Office · Information Science`, `Department Office · Computer Science`, `Student Services`, `College Library Office`, `Financial Services`, `Financial Information Center`, `University and College Bookstore`, `Property and Stores`, `Student Business Affairs`, `Campus Police`, `Registrar Office`.
- **College offices (`CSS`):** `Department Office · Sociology`, `Student Services`, `Financial Services`, `Campus Police`, `Registrar Office` (uses Kennedy Library locally because campus = `6 Kilo`).

### 1.3 Seeded configuration overrides (`system_configuration`)
| Key | Scope | Seed value |
|---|---|---|
| `calendar.active_year` | PLATFORM | `YEAR(RUN_DATE)` |
| `calendar.active_semester_label` | PLATFORM | `"Semester II"` |
| `deadline.withdrawal_date` | PLATFORM | `RUN_DATE + 11 days` |
| `lost_id.fee_amount` | PLATFORM | `200` *(Registrar ID replacement fee, digital, configurable; BR-047)* |
| `lost_id.payment_account` | PLATFORM | `"Sample Bank 1000 0000 0000"` *(to confirm)* |
| `lost_id.payment_instructions_en` | PLATFORM | `"Pay 200 ETB digitally and upload the receipt with your transaction ID."` |
| `lost_id.police_fee_hint` | PLATFORM | `"300 ETB (cash, configurable; BR-047)"` |

### 1.4 Seeded form types and active workflows (v1)
- `UNDERGRADUATE` (`UG`, `FORM CWR/01/2015`, `CONFIRMED`, 14 days from `last_class_date`): Department → Student Services → Library → Financial Services (`STUDENT_FLAG: is_foreign = true`) → Registrar (`is_locked_last = 1`).
- `EVENING` (`EV`, `CWR/14/07`, `TO_CONFIRM`, 14 days from `last_class_date`): Faculty Advisor → Library → Registrar (`is_locked_last = 1`).
- `GRADUATE` (`GR`, `NONE`, 14 days from `trigger_date`): Faculty Advisor → Associate Dean → Library *(Kennedy)* → Bookstore → Property & Stores → Student Business Affairs → Financial Information Center → Registrar (`is_locked_last = 1`).
- `LOST_ID` (`LI`, `NONE`, no return limit): Student Services → Library *(Kennedy)* → Student Business Affairs → Campus Police *(verifies Payment 1 `WOREDA_POLICE`)* → Registrar *(verifies Payment 2 `ID_REPLACEMENT`, `is_locked_last = 1`)*.

## 2. Seeded demo accounts (all `@aau.edu.et`, Dev Login picker)

| Role | Name | Email | Scope / Student details |
|---|---|---|---|
| `ROLE_STUDENT` | Abebe Bekele Tadesse | `abebe.bekele@aau.edu.et` | `UGR/1234/14`, CNCS, Information Science, UG Regular, `GOVERNMENT_SPONSORED` (`is_foreign=0`) |
| `ROLE_STUDENT` | Sara Hassan Ibrahim | `sara.hassan@aau.edu.et` | `UGR/2045/14`, CNCS, Information Science, UG Regular, `FOREIGN` (`is_foreign=1`) |
| `ROLE_STUDENT` | Dawit Teshome Lemma | `dawit.teshome@aau.edu.et` | `UGE/3102/14`, CNCS, Information Science, UG Evening, `SELF_SPONSORED` |
| `ROLE_STUDENT` | Mekdes Alemu Girma | `mekdes.alemu@aau.edu.et` | `GSR/0412/15`, CNCS, Information Science (MSc), GR Regular, `GOVERNMENT_SPONSORED` |
| `ROLE_STUDENT` | Natnael Girma Dessie | `natnael.girma@aau.edu.et` | `UGR/0774/14`, CNCS, Information Science, UG Regular, `GOVERNMENT_SPONSORED` |
| `ROLE_STUDENT` | Hana Tadesse Kebede | `hana.tadesse@aau.edu.et` | `UGR/5501/14`, CSS (6 Kilo), Sociology, UG Regular *(proves Kennedy local routing)* |
| `ROLE_DEPARTMENT_OFFICER` | Meron Alemu | `meron.alemu@aau.edu.et` | CNCS · Department Office · Information Science |
| `ROLE_STUDENT_SERVICES_OFFICER` | Abel Tesfaye | `abel.tesfaye@aau.edu.et` | CNCS · Student Services |
| `ROLE_LIBRARY_OFFICER` | Yared Tilahun | `yared.tilahun@aau.edu.et` | CNCS · College Library Office |
| `ROLE_LIBRARY_OFFICER` | Tigist Bekele | `tigist.bekele@aau.edu.et` | Kennedy Library (`CROSS_COLLEGE`) |
| `ROLE_FINANCE_OFFICER` | Bereket Desta | `bereket.desta@aau.edu.et` | CNCS · Financial Services & Financial Information Center |
| `ROLE_FACULTY_ADVISOR` | Dr. Girma Assefa | `girma.assefa@aau.edu.et` | CNCS · Faculty Advisor |
| `ROLE_ASSOCIATE_DEAN` | Dr. Selamawit Haile | `selamawit.haile@aau.edu.et` | CNCS · Associate Dean (GSR) |
| `ROLE_BOOKSTORE_OFFICER` | Kidist Mulugeta | `kidist.mulugeta@aau.edu.et` | CNCS · University and College Bookstore |
| `ROLE_PROPERTY_OFFICER` | Tariku Worku | `tariku.worku@aau.edu.et` | CNCS · Property and Stores |
| `ROLE_STUDENT_BUSINESS_AFFAIRS_OFFICER` | Rahel Solomon | `rahel.solomon@aau.edu.et` | CNCS · Student Business Affairs |
| `ROLE_CAMPUS_POLICE_OFFICER` | Inspector Solomon Kebede | `solomon.kebede@aau.edu.et` | CNCS · Campus Police |
| `ROLE_REGISTRAR_OFFICER` | Hiwot Worku | `hiwot.worku@aau.edu.et` | CNCS · Registrar Office |
| `ROLE_COLLEGE_ADMIN` | Ato Samuel Mekonnen | `samuel.mekonnen@aau.edu.et` | CNCS · College Administrator |
| `ROLE_COLLEGE_ADMIN` | W/ro Almaz Negash | `almaz.negash@aau.edu.et` | CSS (6 Kilo) · College Administrator |
| `ROLE_SYSTEM_ADMIN` | Dr. Fikadu Tessema | `fikadu.tessema@aau.edu.et` | Global · System Administrator |

## 3. Seeded demo requests (dates relative to `RUN_DATE`)

| Ref (example) | Student | Type | Status | State & Purpose |
|---|---|---|---|---|
| `YYYY-UG-000001` | Abebe Bekele | `UNDERGRADUATE` | `COMPLETED` | Submitted `D-6`, completed `D-2`; has generated PDF, SHA-256 hash, QR token, `college_record` (`NEW`). |
| `YYYY-UG-000002` | Sara Hassan (`FOREIGN`) | `UNDERGRADUATE` | `IN_REVIEW` | Submitted `D-4`; Dept/Student Services/Library approved; **Financial Services `PENDING` & overdue** (`activated_at = D-4` → demonstrates conditional step + overdue escalation). |
| `YYYY-LI-000001` | Natnael Girma | `LOST_ID` | `IN_REVIEW` | Submitted `D-5`; Student Services, Kennedy Library, Student Business Affairs, Campus Police (Payment 1 `VERIFIED`, 300 ETB) approved; **Registrar `PENDING`, Payment 2 `AWAITING_EVIDENCE`** (200 ETB); ready for Gate Display & Payment 2 upload. |
| `YYYY-GR-000001` | Mekdes Alemu | `GRADUATE` | `IN_REVIEW` | Submitted `D-3`; Advisor & Associate Dean approved; **Kennedy Library `PENDING`** (demonstrates cross-college tag while owned by CNCS). |
| `YYYY-EV-000001` | Dawit Teshome | `EVENING` | `RETURNED` | Returned by Faculty Advisor (`D-1`) with reason `"Last class attendance date does not match department register."` and `last_class_date` flagged correctable (demonstrates return & resubmit). |

Also seeded: 2 active announcements (1 university withdrawal deadline pinned for `RUN_DATE + 11 days`; 1 CNCS office notice) and 2 sample approved official knowledge documents (synthetic AAU Clearance Guide PDF & Lost ID FAQ TXT, for Phase 10/11 AI demo).

## 4. 10-minute live demo script

| Time | Role | Steps & What to point out |
|---|---|---|
| **0:00–1:30** | Student (Abebe) | Sign in on `/signin` via Dev Login (note Google `@aau.edu.et` only, no passwords). Show dashboard (`/student`): deadline banner, active/completed counts, 4 form cards. Start a new Undergraduate request (`/student/request/UNDERGRADUATE`): locked record fields, Financial Services shown `Not applicable` (`is_foreign=false`), fill Part I, submit → reference assigned, first task sent to Department. |
| **1:30–3:30** | Department Officer (Meron) → Student (Dawit) | Sign in as Meron (`/office`): show KPIs, open Abebe's task (data minimisation — only Department fields visible). Approve (OFF-05) → next stage activates. Then switch to Dawit (`/student/requests`): open returned Evening request, show verbatim return reason, edit only the unlocked `last_class_date`, resubmit → returns directly to Faculty Advisor (BR-032). |
| **3:30–5:30** | Student (Natnael) → Campus Police / Registrar (Hiwot) | Open Natnael's Lost ID request (`/student/requests/:id`): show Gate Display (`/gate`, phone viewport 390 px, "Not an approval" notice, no Gate Guard account). Open Payment 2 (`/payment/ID_REPLACEMENT`): 200 ETB from settings, enter bank transaction ID + upload receipt. Sign in as Hiwot (Registrar, `/office/tasks`): show `Payment 2` tab, verify Payment 2 (Payment 1 already verified by Campus Police), approve → `COMPLETED`, PDF generated. |
| **5:30–7:00** | Public QR Verify + Student PDF | Open Natnael's or Abebe's `/record`: preview PDF with full approver names, form number, QR code, SHA-256 hash. Open `/verify/:qrToken` in an incognito tab (no login): shows `valid`, `HASH_OK`, reference, form, completion date, approvals — no personal student number or phone. |
| **7:00–8:30** | College Admin (Samuel) & System Admin (Fikadu) | Sign in as Samuel (`/college`): show CNCS requests, Sara's overdue Financial Services task, send reminder / reassign, open `/college/records` and click **Mark as filed** (blue button, status stays Completed), point out *"Monitoring only"* banner (no Approve/Return buttons, BR-007). Sign in as Fikadu (`/admin`): show Colleges, Workflow Editor (`/admin/workflows/UNDERGRADUATE`), Cross-College Scope (Kennedy Library), Audit Log (append-only). |
| **8:30–10:00** | *(Optional — AI Track, droppable first)* System Admin & Student | As Fikadu on `/admin/ai-knowledge`: show approved & `INDEXED` official clearance guide and usage metrics. As Abebe in Student Portal: open **AI Clearance Assistant** panel (UI-10), ask *"What offices approve a Lost ID request?"* → grounded answer with source citation + informational notice. Ask *"What is the status of my request?"* → directs to `/student/requests` without reading/sending request data (BR-074). |
