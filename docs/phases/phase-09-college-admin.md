# Phase 09: College Administrator Workspace

## 1. Goal and target date
- **Goal:** Build the College Administrator Interface (`UI-03`) and Office Management Interface (`UI-04`) strictly scoped to the caller's own college: dashboard, request monitoring, overdue escalations (remind & reassign), offices & staff CRUD, completed records (`Mark as filed`), college settings (permitted labels & Lost ID fee), college announcements, and own-college audit log.
- **Target date:** 18 Jan 2027 *(Post-Cut-Line)*.

## 2. Prerequisites
- Phase 08 complete (`phase 08 done`).
- Read `02_ROLES_AND_ROUTES.md` §5.4, `04_openapi.yaml` (`/college/*`, `/manage/announcements*`), `07_DESIGN_TOKENS_AND_COMPONENTS.md` (DC-12, DC-14, DC-15), BR-007 to BR-012, BR-052, BR-053, FR-018 to FR-027.

## 3. In scope and out of scope
- **In scope:** Backend `modules/college/*` and `modules/manage-announcements/*` (college scope); Frontend `/college` (Console Dashboard), `/college/requests`, `/college/requests/:requestId` (supervisor view, zero Approve/Return buttons, DC-14), `/college/overdue` + Reassign dialog, `/college/offices` + Create/Edit + Detail/Deactivate, `/college/staff` + Create Officer dialog + Unassigned task assignment, `/college/records` + Review + `Mark as filed` (blue/secondary button, DC-15), `/college/settings`, `/college/announcements` + Compose, `/college/audit` (DC-28).
- **Out of scope:** Record transfer (`CA-14`–`CA-16`), Central Records (`CAC-01`–`CAC-05`), College Reports (`CA-17`), Substitute dialog (`CA-11`), bulk CSV/PDF exports (all post-pilot per `10_POST_PILOT_SPEC.md`).

## 4. Task checklist (build order)
- [ ] Implement `backend/src/modules/college/*` (`getCollegeDashboard`, `listCollegeRequests`, `getCollegeRequest`, `listOverdueTasks`, `remindOffice`, `reassignTask`, `listUnassignedTasks`, `assignTask`, `listCollegeOffices`, `createCollegeOffice`, `getCollegeOffice`, `updateCollegeOffice`, `deactivateCollegeOffice` refusing if open tasks exist, `listCollegeStaff`, `createCollegeOfficer`, `updateCollegeOfficer`, `deactivateCollegeOfficer`, `listCollegeRecords`, `getCollegeRecord`, `markRecordFiled`, `getCollegeSettings`, `updateCollegeSettings`, `listCollegeAudit`).
- [ ] Implement `backend/src/modules/manage-announcements/*` (`listManagedAnnouncements`, `createAnnouncement`, `updateAnnouncement`, `deleteAnnouncementDraft`, `publishAnnouncement`, `unpublishAnnouncement`) supporting both `ROLE_COLLEGE_ADMIN` (own college) and `ROLE_SYSTEM_ADMIN` (university).
- [ ] Build frontend `src/api/endpoints/college.js` & `manageAnnouncements.js` and `src/features/college-admin/` pages (`CA-01`–`CA-10`, `CA-12`, `CA-13`, `CA-18`–`CA-20`, `/college/audit`).
- [ ] Enforce supervisor boundary banners (`DC-14`), Kennedy remind-only rule on cross-college tasks (`FR-047`), blue/secondary `Mark as filed` button (`DC-15`), and removal of the PNG "University-wide offices" card on `CA-06` (`DC-12`).
- [ ] Add integration tests verifying college isolation (`T-RBAC-03`), refusal of approve/return (`T-RBAC-01`), refusal to deactivate office with open tasks (`409 OFFICE_HAS_OPEN_TASKS`), and `Mark as filed` keeping request status `COMPLETED`.

## 5. Tables and endpoints touched
- **Tables:** `office`, `user_account`, `role_assignment`, `role_title`, `clearance_request`, `clearance_task`, `task_escalation`, `college_record`, `system_configuration`, `announcement`, `announcement_text`, `audit_log`, `notification`.
- **Endpoints (`04_openapi.yaml`):** `GET /college/dashboard`, `GET /college/requests`, `GET /college/requests/{requestId}`, `GET /college/overdue`, `POST /college/tasks/{taskId}/remind`, `POST /college/tasks/{taskId}/reassign`, `GET /college/tasks/unassigned`, `POST /college/tasks/{taskId}/assign`, `GET/POST /college/offices`, `GET/PATCH /college/offices/{officeId}`, `POST /college/offices/{officeId}/deactivate`, `GET/POST /college/staff`, `PATCH /college/staff/{userId}`, `POST /college/staff/{userId}/deactivate`, `GET /college/records`, `GET /college/records/{recordId}`, `POST /college/records/{recordId}/file`, `GET/PATCH /college/settings`, `GET /college/audit`, `/manage/announcements*`.

## 6. Screens
- **UI IDs:** `UI-03` College Administrator Interface, `UI-04` Office Management Interface.
- **PNGs:** `CA-01`–`CA-10`, `CA-12`, `CA-13`, `CA-18`–`CA-20` (plus `/college/audit` per DC-28).

## 7. Acceptance checks
1. CNCS College Admin (`samuel.mekonnen@aau.edu.et`) sees CNCS requests, offices, staff, records, and audit log only; requesting any CSS record returns `404 NOT_FOUND`.
2. Zero Approve or Return buttons appear anywhere in `/college/*`; direct API call to `/office/tasks/:id/approve` returns `403 FORBIDDEN`.
3. Sending a reminder or reassigning an overdue task writes a `task_escalation` row, a notification, and an `audit_log` entry; Kennedy cross-college tasks allow Remind only (FR-047).
4. Deactivating an office with pending tasks returns `409 OFFICE_HAS_OPEN_TASKS`; creating an officer enforces `@aau.edu.et` and refuses combining `ROLE_COLLEGE_ADMIN` + `ROLE_REGISTRAR_OFFICER` (FR-042).
5. Clicking **Mark as filed** on `/college/records/:id` changes `record_state` to `FILED` while keeping `clearance_request.status = COMPLETED` (BR-053, DC-15).
6. Updating college `lost_id.fee_amount` / `lost_id.payment_account` writes an audit entry and reflects on new Lost ID Payment 2 screens for that college.
7. `npm run lint` and `npm test` pass.

## 8. Drop-order position
- **Drop-order #2** (announcements, extra college settings), **#4** (offices-and-staff create screens — keep seeded), **#5** (other College Admin extras).

## 9. Commit message
`phase 09 done`
