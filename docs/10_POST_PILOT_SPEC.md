# 10_POST_PILOT_SPEC: post-pilot features (out of pilot build scope)

Read with `00_OVERVIEW.md` section 1 and `02_ROLES_AND_ROUTES.md` section 5.6. None of the items below are built in the 11 pilot phases, and their sidebar entries are hidden in the pilot. Where database tables already exist in `03_DATABASE_SCHEMA.sql`, they are noted so post-pilot work is additive.

## 1. Multilingual interface: Amharic (`am`) and Afaan Oromoo (`om`)
- **Scope:** FR-125, NFR-010. Pilot ships English (`en.json`) only with AM/OM disabled in `LanguageSwitch`.
- **Post-pilot work:** Populate `frontend/src/i18n/am.json` and `om.json` (native-speaker review of status glossary), enable `am`/`om` in `LanguageSwitch` and `M-06` bottom sheet, render Amharic with `@fontsource/noto-sans-ethiopic`, populate `*_am`/`*_om` columns (`college`, `office`, `form_type`, `form_field_definition`, `announcement_text`, `role_title`), and support PDF language switching (`pdf.language`). Language switching must preserve unsaved form input (NFR-010.2). AI Clearance Assistant remains English-only until AAU approves multilingual evaluation (NFR-013.5).

## 2. Central archive, undergraduate record transfer, and handover log
- **Scope:** FR-084 to FR-092, BR-013, BR-054 to BR-059, BR-071; UI-08 (`CAC-01` to `CAC-05`, `CA-14` to `CA-16`).
- **Schema already present:** `record_transfer` (incl. `return_reason` + `complaint_note` per BR-071), `record_transfer_item`, `central_archive`, `college_record.record_state` (`READY_FOR_TRANSFER`, `TRANSFER_PENDING`, `TRANSFERRED`).
- **Rules:** Only completed `UNDERGRADUATE` records of graduated students are eligible, within a configurable handover window (default 2 weeks after graduation, BR-055). Originating `ROLE_COLLEGE_ADMIN` transfers directly to the **6 Kilo College Administrator** (holding central records custody under BR-013; never routed through the 6 Kilo Registrar Office, BR-056). Receiving custodian acknowledges receipt (adds to `central_archive`) or returns as incomplete with a mandatory `return_reason` and optional `complaint_note` for failures, errors, or delays (BR-071). Routes: `/college/transfer`, `/college/handover-log`, `/central/incoming`, `/central/incoming/:transferId`, `/central/archive`, `/central/verify`.

## 3. Substitute approvers (delegation)
- **Scope:** FR-035, BR-019; `CA-11_name_substitute_dialog.png`.
- **Schema already present:** `delegation` table and `approval_decision.acting_for_user_id`.
- **Rules:** Where an office has several officers, an administrator (`ROLE_COLLEGE_ADMIN`) assigns an active substitute officer for a bounded `[valid_from, valid_until]` period. Decisions made under delegation record both `decided_by` and `acting_for_user_id` and display `"Acting for <Name>"` on `OFF-05` and `OFF-08`.

## 4. Kennedy Library staff-and-queue administration
- **Scope:** FR-048, `ROLE_KENNEDY_LIBRARY_ADMIN`, `KEN-04_kennedy_staff_and_queue_admin.png`.
- **Rules:** Dedicated management view for Kennedy Library staff workload, unassigned cross-college task distribution, auto-balancing, and substitute naming—strictly scoped to Kennedy Library with zero college-admin or global powers.

## 5. Advanced reports and exports (PDF / CSV)
- **Scope:** FR-026, FR-114, FR-115, UC-27, UC-37; `CA-17`, `SA-21`, bulk export buttons on `REG-07`, `CA-12`, `CA-17`, `SA-22`.
- **Rules:** Scoped turnaround-time, volume, return-rate, and overdue reports for College Admin (own college) and System Admin (global aggregates only), with audited CSV/PDF exports.

## 6. System Admin post-pilot screens
- **Platform Monitoring (`/admin/monitoring`, `SA-02`):** Live service/DB/email/scheduler health metrics, queue depths, and error rates (aggregates only).
- **Integrations (`/admin/integrations`, `SA-19`):** Manage Google OAuth, HTTPS email provider, and future approved adapters (ISIMS, student records — never enabled without AAU written approval, FR-015).
- **Permission-Matrix Editor (`/admin/roles`, `SA-10` editing):** Pilot renders `SA-10` read-only; post-pilot adds audited permission toggles while keeping hard invariants (`BR-007` supervisors never approve, `FR-042` role separation) locked.
- **PDF Template Settings (`/admin/settings?tab=pdf`, `SA-18`):** Upload official AAU logo, edit header/footer text, template version, and PDF language.

## 7. Explicitly out of scope (future phases / not in this project)
Staff clearance, intra-university transfer applications, live ISIMS / student-portal readmission integration, library-management module, Woreda Police integration, online payment gateway, automated receipt verification against police/bank systems, native mobile app, Fayda authentication, certificate-based PDF digital signatures in v1 (BR-063; future recommendation), and AI decision-making or staff AI assistant.
