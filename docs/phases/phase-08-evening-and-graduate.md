# Phase 08: Evening and Graduate Forms + Kennedy Library Cross-College Views

## 1. Goal and target date
- **Goal:** Complete the Evening (`EVENING`) and Graduate (`GRADUATE`) clearance form flows on the existing generic engine—verifying `clearance_trigger`/`trigger_date`/`thesis_status` fields, 14-day return limits, and Kennedy Library's dual local + cross-college dashboard, queue, and review views (`UI-07`).
- **Target date:** 14 Jan 2027 *(Post-Cut-Line)*.

## 2. Prerequisites
- Phase 07 complete (`phase 07 done`).
- Read `02_ROLES_AND_ROUTES.md` §3, §5.2–5.3, §7; `07_DESIGN_TOKENS_AND_COMPONENTS.md` (DC-06, DC-11, DC-13, DC-30); BR-015, BR-034 to BR-038, FR-043 to FR-048, FR-055 to FR-060.

## 3. In scope and out of scope
- **In scope:** Verify/complete seeded `form_field_definition`, `checklist_item`, `return_reason_category`, `correctable_item` for `EVENING` and `GRADUATE`; seed Evening (`YYYY-EV-000001`) and Graduate (`YYYY-GR-000001`) demo requests (`08_SEED_DATA_AND_DEMO_SCRIPT.md` §3); Frontend Evening & Graduate wizard variants (dynamic from `getFormDefinition`, incl. 8-office expandable route on mobile `M-15`), Faculty Advisor & Associate Dean review variant (`ADV-01`), Kennedy Library dual-scope Dashboard (`KEN-01`), Queue with owning-college & Local/Cross-college scope filters (`KEN-02`), and Cross-College Review banner (`KEN-03`).
- **Out of scope:** Kennedy Library Administrator staff-and-queue screen (`KEN-04`, post-pilot per `10_POST_PILOT_SPEC.md`).

## 4. Task checklist (build order)
- [ ] Verify Evening (`EVENING`, `CWR/14/07 (to confirm)`, 3 stages) and Graduate (`GRADUATE`, 8 stages, `clearance_trigger`, `trigger_date`, `thesis_status`, conditional `withdrawal_reason` when `WITHDRAWAL`) definitions and checklists in `backend/src/seed/`.
- [ ] Seed Evening (`RETURNED` by Faculty Advisor) and Graduate (`PENDING` at Kennedy Library cross-college) demo requests in `backend/src/seed/requests.js`.
- [ ] Verify `modules/office/*` returns Kennedy scope tags (`LOCAL` vs `CROSS_COLLEGE`), owning college filter, and scope breakdown bars for `office.scope_type = 'CROSS_COLLEGE'`.
- [ ] Build frontend Evening & Graduate wizard polish (`STU-20`–`STU-24`, `M-14`, `STU-30`–`STU-34`, `M-15` 8-office expandable route) using `DynamicForm` (zero form-specific hard-coding).
- [ ] Build frontend Faculty Advisor / Associate Dean review view (`ADV-01`) and Kennedy Library views (`KEN-01`, `KEN-02`, `KEN-03` with ownership-retention banner FR-047).
- [ ] Add integration & E2E smoke tests for Evening, Graduate, and Kennedy dual-scope routing (`T-WF-03`).

## 5. Tables and endpoints touched
- **Tables:** `form_type`, `workflow_definition`, `workflow_stage`, `cross_college_scope`, `form_field_definition`, `checklist_item`, `clearance_request`, `clearance_task`, `approval_decision`.
- **Endpoints (`04_openapi.yaml`):** Existing `/forms/{typeCode}`, `/requests*`, `/office/dashboard`, `/office/tasks` (with `owningCollegeId` & `scopeTag` filters), `/office/tasks/{taskId}` (Kennedy & Advisor variants).

## 6. Screens
- **UI IDs:** `UI-01` Student Portal (Evening & Graduate), `UI-05` Operational Officer (Faculty Advisor / Associate Dean), `UI-07` Kennedy Library.
- **PNGs:** `STU-20`–`STU-24`, `M-14`, `STU-30`–`STU-34`, `M-15`, `ADV-01`, `KEN-01`, `KEN-02`, `KEN-03`.

## 7. Acceptance checks
1. Evening student (`dawit.teshome@aau.edu.et`) gets `EVENING` suggested, sees `CWR/14/07 (to confirm)` (DC-06), submits through Faculty Advisor → CNCS Library → Registrar; 6 Kilo evening student routes Library to Kennedy Library (`LOCAL`).
2. Graduate student (`mekdes.alemu@aau.edu.et`) gets `GRADUATE` suggested, selects `clearance_trigger` (`WITHDRAWAL` or `GRADUATION`) + `trigger_date` + `thesis_status` (DC-11, DC-30); 8-office route sends step 3 to Kennedy Library (`CROSS_COLLEGE`) while `clearance_request.college_id` stays `CNCS` (BR-024, FR-047).
3. Kennedy Library officer sees both `LOCAL` (6 Kilo UG/EV) and `CROSS_COLLEGE` (all colleges GR/LI) tasks in `/office/tasks`, filterable by owning college and scope tag, with no college-admin controls (FR-048).
4. Completed Evening and Graduate records remain at the originating college (`BR-058`).
5. `npm run lint` and `npm test` pass.

## 8. Drop-order position
- **Drop-order #6 (last resort only):** Graduate form, then Evening form (`00_OVERVIEW.md` §5).

## 9. Commit message
`phase 08 done`
