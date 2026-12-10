# Changelog

All notable changes to this project are documented in this file.

## [0.1.0] - 2026-12-10

### Added
- Initialized standalone repository `vfunc.product.simple` from `vfunc.js` sample projects (`SimpleFrontend01` → `frontend/`, `SimpleBackend01` → `backend/`).
- Vendored `vfunc` 1.4.0 and `vfunc-class` 0.8.0 distribution files under `frontend/vendor/vfunc/`.
- Decoupled static serving, security rules, Gradle contract tests, and Playwright E2E tests to serve the app from `/`.
- Added `docs/vui-specs/` specification schema (`SCHEMA.md`) and automated validator (`tools/validate-vui-specs.mjs`).
- Added `tools/design-check.mjs`, `tools/e2e/`, `tools/sync-vfunc.mjs`, and GitHub Actions CI workflow.
