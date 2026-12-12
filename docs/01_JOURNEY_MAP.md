# 01_JOURNEY_MAP: user journeys and state diagrams

Read with `00_OVERVIEW.md`, `02_ROLES_AND_ROUTES.md`, `03_DATABASE_SCHEMA.sql`, and `04_openapi.yaml`. All statuses and roles follow `00_OVERVIEW.md` section 3.

## 1. Request, task, payment, and knowledge-document state diagrams

### 1.1 Clearance request lifecycle (`clearance_request.status`)

```mermaid
stateDiagram-v2
  [*] --> DRAFT : Student creates draft (POST /requests)
  DRAFT --> CANCELLED : Student discards draft (DELETE /requests/{id})
  DRAFT --> IN_REVIEW : Student submits (POST /requests/{id}/submit, assigns YYYY-TT-NNNNNN)
  IN_REVIEW --> RETURNED : Any active office returns task with reason (BR-029)
  RETURNED --> IN_REVIEW : Student corrects & resubmits to same office (BR-032)
  IN_REVIEW --> CANCELLED : Student cancels before any office decides
  IN_REVIEW --> COMPLETED : Registrar Office approves last stage (BR-053)
  COMPLETED --> [*]
  CANCELLED --> [*]
```

### 1.2 Task lifecycle (`clearance_task.task_status`)

```mermaid
stateDiagram-v2
  [*] --> WAITING : Created at submit (all stages after stage 1)
  [*] --> SKIPPED : Condition false (e.g. Financial Services when not FOREIGN, FR-053)
  WAITING --> PENDING : Preceding mandatory stage approved (sequential, BR-028)
  PENDING --> APPROVED : Assigned office approves (triggers next stage or completion)
  PENDING --> RETURNED : Assigned office returns with mandatory reason (BR-029)
  RETURNED --> PENDING : Student resubmits (round_no + 1; display: Resubmitted, BR-032)
  WAITING --> CANCELLED : Request cancelled before any office decides
  PENDING --> CANCELLED : Request cancelled before any office decides
```

> Display states `OVERDUE` (`PENDING` with `overdue_at` set) and `RESUBMITTED` (`PENDING` with `round_no > 1`) are derived, never stored.

### 1.3 Lost ID payment lifecycle (`payment_record.verification_status`)

Two independent records per Lost ID request: `WOREDA_POLICE` (Payment 1, verified by Campus Police) and `ID_REPLACEMENT` (Payment 2, verified by Registrar Office). Verifying one never verifies the other (BR-039, BR-045).

```mermaid
stateDiagram-v2
  [*] --> AWAITING_EVIDENCE : Payment 1 in DRAFT; Payment 2 when Registrar stage activates
  AWAITING_EVIDENCE --> SUBMITTED : Student uploads receipt + details
  SUBMITTED --> VERIFIED : Authorized verifying office approves
  SUBMITTED --> RETURNED : Verifying office returns with mandatory reason
  RETURNED --> SUBMITTED : Student re-uploads (old file kept in version history, FR-071)
```

### 1.4 AI knowledge document lifecycle (`knowledge_document_version`)

Only versions with `approval_status = APPROVED` AND `indexing_status = INDEXED` (and active document) are used by Gemini File Search (FR-133, BR-077).

```mermaid
stateDiagram-v2
  [*] --> UPLOADED : System Admin uploads file + metadata (original saved in file storage)
  UPLOADED --> PROCESSING : Approved with approvalReference; sent to Gemini File Search
  PROCESSING --> INDEXED : Long-running operation succeeds (gemini_document_name stored)
  PROCESSING --> FAILED : Indexing error (admin may retry)
  FAILED --> PROCESSING : System Admin retries indexing
  INDEXED --> ARCHIVED : System Admin replaces or retires version (deleted from File Search, FR-134)
```

## 2. End-to-end user journeys

### 2.1 Sign-in and session (UC-01, BR-001 to BR-003)
1. User opens `/signin` and clicks **Continue with Google** (or Dev Login picker in local dev when `DEV_LOGIN_ENABLED=true`).
2. Server verifies the Google ID token, enforces `@aau.edu.et` (refuses other domains with `403 DOMAIN_NOT_ALLOWED`), matches an imported/invited user, checks an active `role_assignment` (otherwise `/access-denied?reason=NO_ROLE`), and sets httpOnly cookie `aau_session`.
3. Every authenticated call slides the 30-minute inactivity window. After 30 minutes of inactivity, API returns `401 SESSION_EXPIRED` and the UI opens `SessionTimeoutDialog` (OFF-13 / M-24).

### 2.2 Student clearance journeys (UI-01, UC-05 to UC-12, UC-16, UC-42)

| Form | Trigger & Eligibility | Default Sequential Route (configurable, BR-015) | Special Rules |
|---|---|---|---|
| **Undergraduate** (`UNDERGRADUATE`, `UG`) | Regular undergrad; server enforces own college & modality (BR-052) | Department → Student Services → Own-College Library (Kennedy for 6 Kilo) → Financial Services *(foreign students only, FR-053)* → Registrar Office | `FORM CWR/01/2015`; 14-day return limit from `last_class_date`; post-pilot handover to 6 Kilo within 2 weeks of graduation (BR-055). |
| **Evening** (`EVENING`, `EV`) | Evening modality student (BR-052) | Faculty Advisor → Own-College Library (Kennedy for 6 Kilo) → Registrar Office | `CWR/14/07 (to confirm)`; 14-day return limit from `last_class_date`; stays with originating college (BR-058). |
| **Graduate** (`GRADUATE`, `GR`) | Graduate student (BR-052) | Faculty Advisor → Associate Dean (GSR) → Kennedy Library *(cross-college)* → Bookstore → Property & Stores → Student Business Affairs → Financial Information Center → Registrar Office | No printed form number; 14-day return limit from `trigger_date` (withdrawal or graduation); stays with originating college (BR-058). |
| **Lost Student ID** (`LOST_ID`, `LI`) | Any active student (own college, BR-052) | Student Services (Dean of Student) → Kennedy Library *(cross-college)* → Student Business Affairs → Campus Police → Registrar Office | Bookstore Keeper & Sports Master excluded (BR-017); no return deadline; Payment 1 (Woreda Police, 300 ETB cash, configurable) uploaded in Part II & verified by Campus Police; Payment 2 (Registrar ID replacement, 200 ETB digital, configurable) opens at Registrar stage with bank transaction ID; student displays `/student/requests/:id/gate` + paper receipt to Gate Guard (no guard account, BR-005, FR-082). |

**Common student flow:** Select context & form (Step 1) → Review locked record fields & fill inputs in Part I (Step 2) → Review resolved route, attach documents / Payment 1 evidence in Part II (Step 3) → Review summary, tick declaration, Submit (Step 4) → Track status (`/student/requests/:id`) → If returned, open `/correct` (only flagged items editable, resubmits to returning office, BR-032) → On Registrar approval (`COMPLETED`), preview/download PDF Completion Record (`/record`, UC-24) and verify via QR (`/verify/:qrToken`, UI-09, UC-25).

### 2.3 Office officer & Registrar journey (UI-05, UI-06, UI-07, UC-13 to UC-21)
1. Officer signs in to `/office` (KPIs + oldest pending tasks) and opens `/office/tasks`.
2. Opens a task (`/office/tasks/:taskId`): sees only the stage's `visible_fields`, supporting documents, and read-only statuses of preceding offices (FR-029, BR-030).
3. Completes manual check (e.g. Library checks borrowed books by hand, BR-038; Campus Police verifies Payment 1 receipt & logs photo/receipt views, FR-113; Registrar checks all mandatory preceding approvals and Payment 2 for Lost ID, FR-039, FR-067).
4. **Approve** (OFF-05): records decision, activates next stage (or completes request at Registrar: generates PDF + SHA-256 hash + QR token, creates `college_record` with state `NEW`, notifies student & College Admin, BR-053).
5. **Return** (OFF-06 / CP-03): requires reason category, written reason, and at least one correctable item; marks task & request `RETURNED` and notifies student.

### 2.4 College Administrator journey (UI-03, UI-04, UC-04, UC-27, UC-38 to UC-40)
- Supervises own college only (`/college`, `/college/requests`, `/college/overdue`). Never approves or returns tasks (BR-007, FR-017).
- Sends reminders to overdue offices, reassigns tasks within an office, manages offices and officer accounts, publishes college announcements, updates permitted college labels and Lost ID fee/instructions, reviews completed records (`/college/records`, optional `Mark as filed` flag), and reads own-college audit log.
- Reports student status changes (drop, withdrawal, graduation, leaving) to the System Administrator, who applies them (BR-052).

### 2.5 System Administrator journey (UI-02, UC-02, UC-03, UC-28 to UC-32, UC-45, UC-52)
- Global platform administration (`/admin`): registers colleges/departments/programs, creates College Administrators (one active per college, FR-010; never combined with Registrar Officer, FR-042), manages staff role assignments, display titles, versioned workflows, Kennedy Library cross-college rules, platform settings, CSV data imports (including student status & sponsorship updates), global announcements, and append-only global audit log. Never approves or returns clearance tasks (FR-017).
- **AI Knowledge Management (`/admin/ai-knowledge`, UC-52):** uploads official AAU documents with approval references, monitors async File Search indexing (`UPLOADED` → `PROCESSING` → `INDEXED` / `FAILED`), retries failed indexing, replaces or retires versions (deleting retired versions from File Search), and views AI usage/failures/tokens (FR-132 to FR-135).

### 2.6 AI Clearance Assistant student journey (UI-10, UC-50, UC-51)
1. Signed-in student opens the AI Clearance Assistant panel inside the Student Portal (English only in pilot; always shows informational-only notice).
2. Student asks a question; Express verifies session, role (`ROLE_STUDENT`), message length, and per-student/global usage limits (BR-076).
3. If the question asks about the student's own request status, Express does **not** read or send any request data to Gemini (BR-074); it directs the student to `/student/requests` (UC-51).
4. For general clearance questions, Express sends **only the question text** to Gemini (`@google/genai` Interactions API with File Search over approved+indexed official documents) and returns the answer with source titles. If unsupported, says so and refers the student to the responsible office (BR-073).
5. On HTTP 429/503 or timeout, Express retries with backoff and, if still unavailable, returns a clear message pointing to Help & guide (`/help`) without affecting any clearance workflow (NFR-012.2, NFR-012.4).
