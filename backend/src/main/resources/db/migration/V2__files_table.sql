-- SPDX-License-Identifier: Apache-2.0
--
-- Common file attachment metadata table (Flyway V2).
-- Binary payloads are stored outside the database via FileStorage using UUID-based stored_key.

CREATE TABLE IF NOT EXISTS tb_files (
  file_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  ref_type VARCHAR(30) NOT NULL DEFAULT 'GENERAL',
  ref_id VARCHAR(64) NOT NULL DEFAULT '',
  original_name VARCHAR(255) NOT NULL,
  stored_key VARCHAR(255) NOT NULL UNIQUE,
  content_type VARCHAR(100) NOT NULL,
  file_size BIGINT NOT NULL,
  sha256 VARCHAR(64) NOT NULL,
  uploader_id VARCHAR(50) NOT NULL,
  is_deleted TINYINT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL
);

CREATE INDEX idx_tb_files_ref ON tb_files (ref_type, ref_id, is_deleted);
