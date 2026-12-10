# Changelog

All notable changes to this project are documented in this file.

## [0.5.1] - 2026-12-10

### Added
- **VUI-Specs (`docs/vui-specs/`)**: 3-way validator (`routes.js` + `Calls.java` + `programs.js`) with mock-first lifecycle (`PLANNED`, `MOCK_ONLY`, `IMPLEMENTED`), unit tests (`npm run test:tools`), screen catalog (`INDEX.md`), and 6 reference screen specs (`SCR_AUTH_01`, `SCR_DASH_01`, `SCR_ADM_01`, `SCR_ADM_02`, `SCR_ADM_05`, `SCR_BRD_04`).
- **Database migrations (Flyway)**: migrated DDL to `backend/src/main/resources/db/migration/V1__init_schema.sql`, added `mariadb-java-client` (LGPL-2.1, MariaDB 11 / MySQL 8 compatible), preserved `flyway_schema_history` during E2E `reseed()`, and added `FlywayMigrationTest`.
- **Docker & CI**: added multi-stage `Dockerfile`, `.dockerignore`, `docker-compose.yml` (App + MariaDB 11.4 + Redis 7), `.env.example`, and `docker-and-db` GitHub Actions job.

## [0.1.0] - 2026-12-10

### Added
- Initialized standalone repository `vfunc.product.simple` from `vfunc.js` sample projects (`SimpleFrontend01` → `frontend/`, `SimpleBackend01` → `backend/`).
- Vendored `vfunc` 1.4.0 and `vfunc-class` 0.8.0 distribution files under `frontend/vendor/vfunc/`.
- Decoupled static serving, security rules, Gradle contract tests, and Playwright E2E tests to serve the app from `/`.
- Added `docs/vui-specs/` specification schema (`SCHEMA.md`) and automated validator (`tools/validate-vui-specs.mjs`).
- Added `tools/design-check.mjs`, `tools/e2e/`, `tools/sync-vfunc.mjs`, and GitHub Actions CI workflow.
