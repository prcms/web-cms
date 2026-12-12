-- =====================================================================
-- migrations/001_chatbot_knowledge_base.sql
-- Additive migration for databases created from 03_DATABASE_SCHEMA.sql before extension 001.
-- Run once: npm run db:migrate (reads schema_migration, skips versions already applied).
-- Does not drop or rewrite existing tables; only widens uploaded_file.purpose.
-- A database created from the current 03_DATABASE_SCHEMA.sql already contains this block.
-- =====================================================================
USE aau_clearance;
SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- =====================================================================
-- EXTENSION 001: CHATBOT AND KNOWLEDGE BASE  (see docs/11_CHATBOT_DESIGN.md)
-- The same block is appended to 03_DATABASE_SCHEMA.sql and shipped alone as
-- docs/migrations/001_chatbot_knowledge_base.sql for databases created before it.
-- Requires: user_account, uploaded_file, clearance_request, permission, role,
-- role_permission, system_configuration (all defined above).
-- New tables: knowledge_document, knowledge_document_version, chat_conversation,
-- chat_usage_log, chat_message, stored_file_blob.
-- NOT created on purpose: knowledge_chunks (Gemini File Search owns chunking and
-- retrieval); student or clearance copies (messages reference requests by id only).
-- =====================================================================

-- 1. uploaded_file may now hold knowledge documents (originals retained by us)
ALTER TABLE uploaded_file
  MODIFY purpose ENUM('SUPPORTING_DOCUMENT','PAYMENT_EVIDENCE','USER_PHOTO','IMPORT_SOURCE','KNOWLEDGE_DOCUMENT') NOT NULL;

-- 2. Optional database storage driver (STORAGE_DRIVER=database): file bytes live in MySQL
--    so they survive container restarts where no persistent volume is available.
CREATE TABLE stored_file_blob (
  file_id     BIGINT UNSIGNED NOT NULL,
  content     LONGBLOB NOT NULL,
  created_at  DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (file_id),
  CONSTRAINT fk_sfb_file FOREIGN KEY (file_id) REFERENCES uploaded_file (file_id)
) ENGINE=InnoDB;

-- 3. Official knowledge documents (logical document) and their versions (physical file).
--    Only approved versions are ever sent to the Gemini File Search store.
CREATE TABLE knowledge_document (
  document_id        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title              VARCHAR(200) NOT NULL,
  category           ENUM('POLICY','PROCEDURE','FORM_GUIDE','FAQ','DEPARTMENT_GUIDE','OTHER') NOT NULL,
  department_label   VARCHAR(120) NULL,                 -- free label such as 'Registrar Office'
  description        VARCHAR(500) NULL,
  language           CHAR(2) NOT NULL DEFAULT 'en',
  status             ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
  current_version_id BIGINT UNSIGNED NULL,              -- the version chatbot retrieval may use (FK added below)
  created_by         BIGINT UNSIGNED NOT NULL,
  created_at         DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at         DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  archived_by        BIGINT UNSIGNED NULL,
  archived_at        DATETIME(3) NULL,
  active_title_key   VARCHAR(200) GENERATED ALWAYS AS (IF(status = 'ACTIVE', title, NULL)) STORED,
  PRIMARY KEY (document_id),
  UNIQUE KEY uq_kd_active_title (active_title_key),
  KEY ix_kd_status_category (status, category),
  CONSTRAINT fk_kd_creator  FOREIGN KEY (created_by)  REFERENCES user_account (user_id),
  CONSTRAINT fk_kd_archiver FOREIGN KEY (archived_by) REFERENCES user_account (user_id),
  CONSTRAINT ck_kd_language CHECK (language IN ('en','am','om'))
) ENGINE=InnoDB;

-- A version is SEARCHABLE only when: approval_status = 'APPROVED' AND indexing_status = 'INDEXED'
-- AND it is knowledge_document.current_version_id AND the document is ACTIVE.
-- indexing_status is meaningful only for APPROVED versions (PENDING = queued for upload).
CREATE TABLE knowledge_document_version (
  version_id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  document_id           BIGINT UNSIGNED NOT NULL,
  version_no            INT UNSIGNED NOT NULL,
  original_file_id      BIGINT UNSIGNED NOT NULL,        -- durable original (uploaded_file, purpose KNOWLEDGE_DOCUMENT)
  display_name          VARCHAR(200) NOT NULL,           -- name shown in citations; fixed at upload to Gemini
  mime_type             VARCHAR(100) NOT NULL,
  size_bytes            INT UNSIGNED NOT NULL,
  checksum_sha256       CHAR(64) NOT NULL,
  change_note           VARCHAR(500) NULL,
  approval_status       ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  approval_reference    VARCHAR(200) NULL,               -- the official approval (circular, minute, date) recorded by the approver
  approved_by           BIGINT UNSIGNED NULL,
  approved_at           DATETIME(3) NULL,
  rejected_reason       VARCHAR(500) NULL,
  indexing_status       ENUM('PENDING','PROCESSING','INDEXED','FAILED','ARCHIVED') NOT NULL DEFAULT 'PENDING',
  gemini_store_name     VARCHAR(200) NULL,               -- fileSearchStores/... used for this version
  gemini_document_name  VARCHAR(300) NULL,               -- fileSearchStores/.../documents/... once indexed
  gemini_operation_name VARCHAR(300) NULL,               -- long-running upload operation being polled
  indexing_attempts     TINYINT UNSIGNED NOT NULL DEFAULT 0,
  indexing_error        VARCHAR(500) NULL,
  indexing_started_at   DATETIME(3) NULL,
  last_attempt_at       DATETIME(3) NULL,
  indexed_at            DATETIME(3) NULL,
  archived_at           DATETIME(3) NULL,
  created_by            BIGINT UNSIGNED NOT NULL,
  created_at            DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (version_id),
  UNIQUE KEY uq_kdv_version  (document_id, version_no),
  UNIQUE KEY uq_kdv_checksum (document_id, checksum_sha256),
  KEY ix_kdv_queue (approval_status, indexing_status, last_attempt_at),
  KEY ix_kdv_gemini_doc (gemini_document_name),
  CONSTRAINT fk_kdv_document FOREIGN KEY (document_id)      REFERENCES knowledge_document (document_id),
  CONSTRAINT fk_kdv_file     FOREIGN KEY (original_file_id) REFERENCES uploaded_file (file_id),
  CONSTRAINT fk_kdv_approver FOREIGN KEY (approved_by)      REFERENCES user_account (user_id),
  CONSTRAINT fk_kdv_creator  FOREIGN KEY (created_by)       REFERENCES user_account (user_id),
  CONSTRAINT ck_kdv_approved CHECK (approval_status <> 'APPROVED' OR
      (approval_reference IS NOT NULL AND CHAR_LENGTH(TRIM(approval_reference)) >= 3 AND approved_by IS NOT NULL AND approved_at IS NOT NULL)),
  CONSTRAINT ck_kdv_rejected CHECK (approval_status <> 'REJECTED' OR
      (rejected_reason IS NOT NULL AND CHAR_LENGTH(TRIM(rejected_reason)) > 0)),
  CONSTRAINT ck_kdv_indexed  CHECK (indexing_status <> 'INDEXED' OR
      (approval_status = 'APPROVED' AND gemini_document_name IS NOT NULL AND indexed_at IS NOT NULL))
) ENGINE=InnoDB;

ALTER TABLE knowledge_document
  ADD CONSTRAINT fk_kd_current_version FOREIGN KEY (current_version_id) REFERENCES knowledge_document_version (version_id);

-- 4. Conversations and messages (student chatbot). Owned by user_account; enforced in API and by trigger below.
CREATE TABLE chat_conversation (
  conversation_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id         BIGINT UNSIGNED NOT NULL,
  title           VARCHAR(160) NOT NULL,
  status          ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
  message_count   INT UNSIGNED NOT NULL DEFAULT 0,
  last_message_at DATETIME(3) NULL,
  created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  archived_at     DATETIME(3) NULL,
  PRIMARY KEY (conversation_id),
  KEY ix_cc_user (user_id, status, last_message_at),
  CONSTRAINT fk_cc_user FOREIGN KEY (user_id) REFERENCES user_account (user_id)
) ENGINE=InnoDB;

-- Monitoring of provider usage and limits. No message text, no student number, no email.
-- provider_calls counts attempts that reached Gemini (0 for requests rejected locally).
CREATE TABLE chat_usage_log (
  usage_id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id              BIGINT UNSIGNED NULL,               -- NULL for system work (indexing)
  kind                 ENUM('CHAT','INDEXING','STORE_ADMIN') NOT NULL,
  requested_at         DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  request_date         DATE GENERATED ALWAYS AS (DATE(requested_at)) STORED,   -- UTC day
  model                VARCHAR(80) NULL,
  provider_calls       TINYINT UNSIGNED NOT NULL DEFAULT 0,
  input_tokens         INT UNSIGNED NULL,
  output_tokens        INT UNSIGNED NULL,
  total_tokens         INT UNSIGNED NULL,
  latency_ms           INT UNSIGNED NULL,
  outcome              ENUM('OK','NO_SUPPORT','STATUS_CARD','QUOTA_STUDENT','QUOTA_GLOBAL','RATE_LIMITED','PROVIDER_QUOTA',
                            'PROVIDER_ERROR','TIMEOUT','BLOCKED','INVALID_INPUT','DISABLED','ERROR') NOT NULL,
  error_category       VARCHAR(40) NULL,
  provider_status      SMALLINT UNSIGNED NULL,
  used_file_search     TINYINT(1) NOT NULL DEFAULT 0,
  used_personal_context TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (usage_id),
  KEY ix_cul_date (request_date, kind),
  KEY ix_cul_user_date (user_id, request_date),
  CONSTRAINT fk_cul_user FOREIGN KEY (user_id) REFERENCES user_account (user_id)
) ENGINE=InnoDB;

-- Append-only (see triggers). A returned status card is NOT stored: the UI reads live data through
-- GET /chatbot/status-cards, so no student or clearance data is duplicated here.
CREATE TABLE chat_message (
  message_id      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  conversation_id BIGINT UNSIGNED NOT NULL,
  seq_no          INT UNSIGNED NOT NULL,
  role            ENUM('USER','ASSISTANT') NOT NULL,
  content         TEXT NOT NULL,
  intent          ENUM('GENERAL','DOCUMENT','PERSONAL','BOTH') NULL,        -- set on USER rows
  outcome         ENUM('ANSWERED','NO_SUPPORT','STATUS_CARD','FALLBACK','BLOCKED') NULL,   -- set on ASSISTANT rows
  citations       JSON NULL,                                                 -- [{documentId, versionId, title, pageNumber}]
  request_id      BIGINT UNSIGNED NULL,                                      -- request whose context was used or shown
  usage_id        BIGINT UNSIGNED NULL,
  model           VARCHAR(80) NULL,
  prompt_version  VARCHAR(20) NULL,
  was_redacted    TINYINT(1) NOT NULL DEFAULT 0,                             -- identifiers were masked before sending to Gemini
  created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (message_id),
  UNIQUE KEY uq_cm_seq (conversation_id, seq_no),
  KEY ix_cm_conversation (conversation_id, created_at),
  CONSTRAINT fk_cm_conversation FOREIGN KEY (conversation_id) REFERENCES chat_conversation (conversation_id),
  CONSTRAINT fk_cm_request      FOREIGN KEY (request_id)      REFERENCES clearance_request (request_id),
  CONSTRAINT fk_cm_usage        FOREIGN KEY (usage_id)        REFERENCES chat_usage_log (usage_id),
  CONSTRAINT ck_cm_role_outcome CHECK (
    (role = 'USER' AND outcome IS NULL) OR (role = 'ASSISTANT' AND outcome IS NOT NULL)),
  CONSTRAINT ck_cm_length CHECK (CHAR_LENGTH(content) BETWEEN 1 AND 8000)
) ENGINE=InnoDB;

-- 5. Migration bookkeeping (npm run db:migrate applies docs/migrations/*.sql in order)
CREATE TABLE IF NOT EXISTS schema_migration (
  version     VARCHAR(40) NOT NULL,
  description VARCHAR(200) NOT NULL,
  applied_at  DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (version)
) ENGINE=InnoDB;

-- 6. Triggers
DELIMITER $$

-- Conversations: owner of the request context must be the conversation owner (defence in depth).
CREATE TRIGGER trg_chat_message_bi BEFORE INSERT ON chat_message FOR EACH ROW
BEGIN
  DECLARE v_owner   BIGINT UNSIGNED;
  DECLARE v_student BIGINT UNSIGNED;
  IF NEW.request_id IS NOT NULL THEN
    SELECT user_id INTO v_owner FROM chat_conversation WHERE conversation_id = NEW.conversation_id;
    SELECT student_id INTO v_student FROM clearance_request WHERE request_id = NEW.request_id;
    IF v_owner IS NULL OR v_student IS NULL OR v_owner <> v_student THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'chat context request must belong to the conversation owner';
    END IF;
  END IF;
END$$

CREATE TRIGGER trg_chat_message_bu BEFORE UPDATE ON chat_message FOR EACH ROW
BEGIN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'chat_message is append-only'; END$$

-- Only the retention job may delete (it sets @aau_chat_purge = 1 on its own connection).
CREATE TRIGGER trg_chat_message_bd BEFORE DELETE ON chat_message FOR EACH ROW
BEGIN
  IF @aau_chat_purge IS NULL OR @aau_chat_purge <> 1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'chat_message is append-only (retention job only)';
  END IF;
END$$

CREATE TRIGGER trg_chat_conversation_bd BEFORE DELETE ON chat_conversation FOR EACH ROW
BEGIN
  IF @aau_chat_purge IS NULL OR @aau_chat_purge <> 1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'chat_conversation deletion is reserved for the retention job';
  END IF;
END$$

CREATE TRIGGER trg_chat_usage_log_bu BEFORE UPDATE ON chat_usage_log FOR EACH ROW
BEGIN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'chat_usage_log is append-only'; END$$
CREATE TRIGGER trg_chat_usage_log_bd BEFORE DELETE ON chat_usage_log FOR EACH ROW
BEGIN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'chat_usage_log is append-only'; END$$

-- Versions: the original file and its identity never change; approval cannot be withdrawn (archive instead).
CREATE TRIGGER trg_kdv_bu BEFORE UPDATE ON knowledge_document_version FOR EACH ROW
BEGIN
  IF NOT (OLD.document_id <=> NEW.document_id) OR NOT (OLD.version_no <=> NEW.version_no)
     OR NOT (OLD.original_file_id <=> NEW.original_file_id) OR NOT (OLD.checksum_sha256 <=> NEW.checksum_sha256)
     OR NOT (OLD.size_bytes <=> NEW.size_bytes) OR NOT (OLD.mime_type <=> NEW.mime_type)
     OR NOT (OLD.created_by <=> NEW.created_by) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'knowledge document version identity is immutable';
  END IF;
  IF OLD.approval_status = 'APPROVED' AND NEW.approval_status <> 'APPROVED' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'an approved version cannot be un-approved; archive it';
  END IF;
  IF OLD.approval_status = 'REJECTED' AND NEW.approval_status <> 'REJECTED' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'a rejected version stays rejected; upload a new version';
  END IF;
END$$
CREATE TRIGGER trg_kdv_bd BEFORE DELETE ON knowledge_document_version FOR EACH ROW
BEGIN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'knowledge versions are never deleted; archive instead'; END$$
CREATE TRIGGER trg_kd_bd BEFORE DELETE ON knowledge_document FOR EACH ROW
BEGIN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'knowledge documents are never deleted; archive instead'; END$$

DELIMITER ;

-- 7. Reference data: permissions, role grants, settings
INSERT INTO permission (permission_code, description, is_pilot) VALUES
 ('USE_CHATBOT',                  'Use the AAU Clearance Assistant (students)', 1),
 ('MANAGE_KNOWLEDGE_DOCUMENTS',   'Upload, approve, version, archive and re-index official knowledge documents', 1),
 ('VIEW_CHATBOT_USAGE',           'Read chatbot usage, limits and knowledge indexing status (aggregates only)', 1);

INSERT INTO role_permission (role_id, permission_id)
SELECT r.role_id, p.permission_id FROM role r JOIN permission p
 WHERE (r.role_code = 'ROLE_STUDENT' AND p.permission_code = 'USE_CHATBOT')
    OR (r.role_code = 'ROLE_SYSTEM_ADMIN' AND p.permission_code IN ('MANAGE_KNOWLEDGE_DOCUMENTS','VIEW_CHATBOT_USAGE'));

-- Runtime-editable settings. Effective global daily limit = MIN(chatbot.global_per_day, env CHATBOT_DAILY_LIMIT).
INSERT INTO system_configuration (config_key, scope_type, value_json) VALUES
 ('chatbot.enabled',                'PLATFORM', JSON_OBJECT('value', true)),
 ('chatbot.personal_context_enabled','PLATFORM', JSON_OBJECT('value', false)),
 ('chatbot.per_student_per_minute', 'PLATFORM', JSON_OBJECT('value', 3)),
 ('chatbot.per_student_per_day',    'PLATFORM', JSON_OBJECT('value', 30)),
 ('chatbot.global_per_minute',      'PLATFORM', JSON_OBJECT('value', 10)),
 ('chatbot.global_per_day',         'PLATFORM', JSON_OBJECT('value', 400)),
 ('chatbot.max_message_chars',      'PLATFORM', JSON_OBJECT('value', 1000)),
 ('chatbot.history_messages',       'PLATFORM', JSON_OBJECT('value', 12)),
 ('chatbot.retention_days',         'PLATFORM', JSON_OBJECT('value', 180)),
 ('chatbot.disclaimer_en',          'PLATFORM', JSON_OBJECT('value', 'The assistant explains clearance procedures from approved AAU documents. It cannot approve or return requests, and it can make mistakes. Check important answers with the responsible office.')),
 ('knowledge.max_file_mb',          'PLATFORM', JSON_OBJECT('value', 20)),
 ('knowledge.allowed_mime',         'PLATFORM', JSON_ARRAY('application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain','text/markdown')),
 ('knowledge.index_retry_limit',    'PLATFORM', JSON_OBJECT('value', 3));

INSERT INTO schema_migration (version, description) VALUES ('001', 'Chatbot and knowledge base');
