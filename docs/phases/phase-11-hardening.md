# Phase 11: Hardening (Scheduler, Accessibility, Security, Tests, Demo) + AI Clearance Assistant Panel

## 1. Goal and target date
- **Goal:** (A) Harden the entire application for final submission—background scheduler (reminders, overdue escalation, email retries, scheduled announcements), WCAG 2.2 AA & 360 px accessibility audit, Playwright E2E + axe suite, security/RBAC/CSRF/privacy verification, load & backup/restore tests, and full 10-minute demo rehearsal (**never dropped**); and (B) deliver the Student **AI Clearance Assistant** panel (`UI-10`, `UC-50`, `UC-51`, `FR-126` to `FR-131`), usage limits, retention job, and AI tests (**droppable first**).
- **Target date:** 24 Jan 2027 *(Final submission 25 Jan 2027; presentation 28 Jan 2027)*.

## 2. Prerequisites
- Phase 10 complete (`phase 10 done`).
- Read `08_SEED_DATA_AND_DEMO_SCRIPT.md`, `09_TEST_PLAN.md`, NFR-001 to NFR-013, FR-126 to FR-131, BR-065 to BR-077.

## 3. In scope and out of scope
- **In scope (Core Hardening — never dropped):** `backend/src/jobs/` (`scheduler.js`, `reminderJob.js`, `emailRetryJob.js`, `announcementJob.js`), `modules/dev/*` (`POST /dev/jobs/run` gated by `DEV_LOGIN_ENABLED=true && NODE_ENV !== 'production'`), Playwright E2E + `@axe-core/playwright` (`frontend/tests/e2e/`), keyboard & screen-reader walkthrough, 360 px overflow audit, security/RBAC/privacy/log audit, k6 load check (50 users ≤ 3 s p95), `mysqldump` backup/restore check, full 10-minute demo rehearsal (`08_SEED_DATA_AND_DEMO_SCRIPT.md`).
- **In scope (AI Track — droppable first):** `geminiService.js` (`interactions.create` with `file_search` tool, retry/backoff on HTTP 429/503), `modules/ai/*` student endpoints (`/ai/conversations*`, per-student & global rate/daily limits, status-question redirect without DB read BR-074), `jobs/chatRetentionJob.js`, Frontend `AiAssistantPanel.jsx` (`UI-10`, Report Figure 6, English only, informational banner, citations, `/student/requests` link on status questions, `/help` fallback on unavailability), AI tests (`T-AI-01` to `T-AI-08`).
- **Out of scope:** Post-pilot features (`10_POST_PILOT_SPEC.md`), real student data without AAU written approval (BR-070).

## 4. Task checklist (build order)
- [ ] Implement `backend/src/jobs/` (`reminderJob.js`, `emailRetryJob.js` with increasing waits up to `notify.email_retry_limit` BR-066, `announcementJob.js`, `scheduler.js` polling every `SCHEDULER_INTERVAL_SECONDS`) and `modules/dev/*` (`POST /dev/jobs/run` with `asOf`).
- [ ] *(AI Track — droppable first)* Extend `backend/src/services/geminiService.js` with `generateAnswer(questionText)` via `@google/genai` Interactions API + File Search store (`GEMINI_MODEL`, `GEMINI_FILE_SEARCH_STORE`) with exponential backoff on HTTP 429/503; verify only question text is sent (BR-074).
- [ ] *(AI Track — droppable first)* Implement student endpoints in `modules/ai/*` (`listChatConversations`, `createChatConversation`, `listChatMessages`, `sendChatMessage`, `archiveChatConversation`) and `jobs/chatRetentionJob.js` (purges past `chatbot.retention_days` using `@aau_chat_purge = 1`).
- [ ] *(AI Track — droppable first)* Build frontend `AiAssistantPanel.jsx` (`UI-10`, docked/slide-over panel inside Student Portal, always-visible informational notice, citations list, status-redirect button to `/student/requests`, clear unavailable message + `/help` link, full keyboard & screen-reader support NFR-012.6).
- [ ] Build Playwright E2E + `@axe-core/playwright` suite (`frontend/tests/e2e/`) covering Undergraduate, Lost ID, Evening, Graduate, RBAC refusals, QR verify, and *(if enabled)* AI Assistant (`T-AI-01` to `T-AI-08`).
- [ ] Run security & privacy audit: grep frontend bundle for secrets (`GEMINI_API_KEY`), verify logs contain zero PII/tokens, verify HTTPS/cookie/CSRF headers, verify all append-only triggers (`T-AUD-01`).
- [ ] Run load test (`T-PERF-01`: 50 concurrent users ≤ 3 s p95), backup/restore test (`T-REC-01`), 360 px & WCAG 2.2 AA check (`T-A11Y-01`, `T-A11Y-02`), and rehearse the 10-minute demo script (`08_SEED_DATA_AND_DEMO_SCRIPT.md`).

## 5. Tables and endpoints touched
- **Tables:** `clearance_task`, `task_escalation`, `notification`, `announcement`, `audit_log`; *(AI Track)* `chat_conversation`, `chat_message`, `chat_usage_log`, `knowledge_document`, `knowledge_document_version`, `system_configuration`.
- **Endpoints (`04_openapi.yaml`):** `POST /dev/jobs/run` (`runJobsOnce`); *(AI Track)* `GET/POST /ai/conversations` (`listChatConversations`, `createChatConversation`), `GET/POST /ai/conversations/{conversationId}/messages` (`listChatMessages`, `sendChatMessage`), `POST /ai/conversations/{conversationId}/archive` (`archiveChatConversation`).

## 6. Screens
- **UI IDs:** All pilot UIs (`UI-01`–`UI-07`, `UI-09`) verified in E2E/a11y; `UI-10` AI Clearance Assistant panel (Report Figure 6 — no PNG in `design-reference/`).
- **PNGs:** Full regression against `02_ROLES_AND_ROUTES.md` Appendix A.

## 7. Acceptance checks
1. `POST /dev/jobs/run` with `asOf = now + 4 days` sends reminders, marks overdue tasks (`overdue_at` set), notifies College Admin, and retries failed emails up to 3 times while preserving `IN_APP` rows (`T-SCHED-01`).
2. `npm run test:e2e` passes all role journeys with zero serious/critical axe-core WCAG 2.2 AA violations and zero horizontal overflow at `360 px` (`T-A11Y-01`, `T-A11Y-02`).
3. *(AI Track)* Student asks general clearance question → receives grounded English answer + File Search citation title + informational notice (`T-AI-03`); asks about own request status → receives `STATUS_REDIRECT` to `/student/requests` with zero DB clearance reads and zero student data sent to Gemini (`T-AI-04`); simulated 429/503 returns `503 AI_UNAVAILABLE` + `/help` link while all core clearance endpoints stay healthy (`T-AI-06`); non-student roles receive `403` (`T-AI-01`).
4. Static bundle/log check confirms zero secrets (`GEMINI_API_KEY`) in `frontend/dist` and zero student PII in server logs (`T-AI-08`).
5. Load test meets 50 concurrent users ≤ 3 s p95 (`T-PERF-01`); `mysqldump` + restore matches all row counts (`T-REC-01`); 10-minute demo script runs cleanly end to end.
6. `npm run lint`, `npm test`, `npm run build`, and `npm run test:e2e` all pass.

## 8. Drop-order position
- **Hardening (scheduler, a11y, security, tests, demo):** **Never dropped** (`00_OVERVIEW.md` §5).
- **AI Clearance Assistant panel, limits, and AI tests:** **Drop-order #1** (first thing dropped if time runs short).

## 9. Commit message
`phase 11 done`
