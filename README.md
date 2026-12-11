# vfunc-framework

**English** | [한국어](README.ko.md)

A full-stack admin and business web application framework built with **vfunc.js** (layer 1–3, no-build Vanilla JS) on the front end and **Spring Boot 4 + MyBatis + Flyway** on the back end, driven by screen-level UI specifications (`docs/vui-specs/`).

- **Version**: `0.5.1`
- **Homepage & Live Demo**: https://vidkid-indy.github.io/vfunc-framework/ (Live Demo: https://vidkid-indy.github.io/vfunc-framework/demo/)
- **License**: Apache-2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE), [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md))
- **Repository**: https://github.com/vidkid-indy/vfunc-framework

---

## Start with AI in 4 Steps

1. **Clone (or download Release ZIP)**: `git clone https://github.com/vidkid-indy/vfunc-framework.git`
2. **Open the folder** in your IDE (Claude Code, Antigravity, Cursor, Codex, …).
3. **Start a new AI session** in the repository root.
4. **Type one sentence**:
   ```text
   START_HERE.md를 읽고 시작해줘
   ```
   *(or simply `시작해 볼까?`)* — the agent reads [START_HERE.md](START_HERE.md), [CLAUDE.md](CLAUDE.md), and [docs/ai-prompts/](docs/ai-prompts/README.md) to guide you through **Stage 0 (Business Plan) → Stage 1 (VUI-Spec) → Stage 2 (Frontend + Mock) → Stage 3 (Backend)**.

---

## Highlights

- **No-Build Vanilla JS Frontend (`frontend/`)**: Pure ES modules running on vendored `vfunc` 1.4.0 + `vfunc-class` 0.8.0 (`frontend/vendor/vfunc/`). Zero bundler, zero external CDN requests, strict CSP, and design-token separation (`var(--vf-*)`).
- **Mock-First + Real HTTP Dual Mode**: Ships with an in-page WebAssembly SQLite mock server (`sql.js`) for instant UI prototyping, and switches to the Spring Boot API over HTTP with `?mode=http` (same 67-call contract).
- **Security-First Backend (`backend/`)**: Java 17, Spring Boot 4, MyBatis, Flyway (`V1__init_schema.sql`), H2 (demo) / MariaDB 11 & MySQL 8 (prod). Default-deny API gate (`Calls.java`), `HttpOnly` + `SameSite=Strict` cookie sessions, CSRF guard (`ApiGuardFilter`), OWASP HTML sanitization, and `#{}`-only SQL binding (`SqlRulesTest`).
- **Screen-Driven Spec Workflow (`docs/vui-specs/`)**: Define each screen's layout template, roles, menu registration, API contract, UI elements, event rules, and E2E scenarios in `SCR_*.json`. Supports `PLANNED` → `MOCK_ONLY` → `IMPLEMENTED` lifecycles with automated 3-way validation (`routes.js` ↔ `Calls.java` ↔ `programs.js`).
- **Ready for Multi-PC & Docker Workflows**: Develop on any PC with just JDK 17 + Node (`demo` profile with in-memory H2), or run the full stack (`App + MariaDB 11.4 + Redis 7`) via `docker compose up --build`. GitHub Actions CI automatically verifies MariaDB migrations, Docker builds, 3 browser engines, and secret scanning.

---

## Repository Structure

```text
vfunc-framework/
├── frontend/                  # No-build Vanilla JS (ESM) app + sql.js mock server + Playwright E2E
│   ├── index.html
│   ├── css/  js/  locales/
│   ├── vendor/                # vfunc (1.4.0 / 0.8.0), sql.js, SunEditor, SheetJS (with licenses)
│   └── test/e2e/              # 53 E2E tests (run against both mock server and real backend)
├── backend/                   # Java 17 + Gradle + Spring Boot 4 + MyBatis + Flyway
│   ├── build.gradle
│   ├── src/main/resources/db/migration/   # Flyway SQL migrations (V1__init_schema.sql)
│   ├── src/test/java/         # 74 JUnit tests (contract, guard, permissions, SQL rules, Flyway)
│   └── test/e2e/              # Backend-specific E2E tests
├── docs/vui-specs/            # Screen-level UI-API-test specs (SCHEMA.md, INDEX.md, SCR_*.json)
├── tools/                     # design-check.mjs, validate-vui-specs.mjs, sync-vfunc.mjs, e2e/
├── Dockerfile                 # Multi-stage JDK 17 -> JRE 17 non-root image
├── docker-compose.yml         # App + MariaDB 11.4 + Redis 7
└── .github/workflows/ci.yml   # Checks, 3-browser E2E, backend E2E, MariaDB + Docker, gitleaks
```

---

## Built-In Reference Modules

The framework ships with a complete working admin & portal baseline (20 screens, 67 APIs):

- **Authentication & Account**: Sign-in with lockout policy, registration with live password rules, 6-digit OTP verification, password reset, My Page, Terms/Privacy Policy, and Open Source License notice.
- **Administration**: Role-based dashboard, Common Codes, Users (search/approve/unlock/delete), Roles, Role-to-Menu mapping, and Hierarchical Menu management.
- **Content**: Notices (with scheduled popups), Free Board, FAQ (accordion), Q&A (secret posts & admin answers), with SunEditor + OWASP allow-list HTML sanitization.
- **System & Operations**: System Settings, versioned System Messages, i18n Dictionary, Open Source Licenses, API Catalog & History (Excel export/import via SheetJS), Batch Jobs & Privacy Audit logs, Access Logs, and Menu Usage Logs.

---

## Quick Start

### 1. Local Development (JDK 17+, No DB/Docker Required)
```bash
cd backend
./gradlew bootRun
```
Open `http://127.0.0.1:8080/` (redirects to `/index.html?mode=http`, runs in-memory H2 in MySQL mode with Flyway).

Demo accounts (`demo` profile only — refused outside `demo`):
- `admin` / `Admin!2345` (Administrator)
- `user` / `User!2345` (Standard user)
- `dev` / `Dev!23456` (Developer)

### 2. Single-Container Docker (Standalone Demo, Any PC)
Run without cloning or installing Java (published to GHCR for `linux/amd64` & `linux/arm64`):
```bash
docker run --rm -p 8080:8080 \
  -e SPRING_PROFILES_ACTIVE=demo \
  -e SERVER_ADDRESS=0.0.0.0 \
  -e VFUNC_ALLOWED_ORIGINS=http://localhost:8080,http://127.0.0.1:8080 \
  ghcr.io/vidkid-indy/vfunc-framework:latest
```
Or build and run locally from this repository (no `.env` needed):
```bash
docker compose -f docker-compose.standalone.yml up --build
```
Open `http://localhost:8080/` (full Spring Boot backend + embedded H2 + frontend + file uploads).

### 3. Full Clustered Docker Compose (Nginx + App + MariaDB 11.4 + Redis 7)
```bash
cp .env.example .env
# Edit .env and set a 32+ character VFUNC_SECRET and DB passwords
docker compose up --build
```
Open `http://localhost:8080/`.

### 3. Frontend Only (In-Page Mock Server)
```bash
python -m http.server 8080
```
Open `http://localhost:8080/frontend/`.

---

## Screen-Driven Development (`docs/vui-specs/`)

New business screens follow the spec-first workflow documented in [docs/vui-specs/README.md](docs/vui-specs/README.md) and [docs/vui-specs/SCHEMA.md](docs/vui-specs/SCHEMA.md):

1. Create `docs/vui-specs/SCR_<MODULE>_<NN>.json` (the 6 included `SCR_*.json` files serve as reference templates).
2. For **mock-first** frontend prototyping, mark new APIs `"status": "MOCK_ONLY"` so `npm run check:specs` validates `frontend/js/api/routes.js` without blocking on backend implementation.
3. Once implemented on the backend (`Calls.java`, Controller, Service, Mapper, Flyway migration), switch `"status"` to `"IMPLEMENTED"` to enforce full 3-way contract parity.

---

## Verification

```bash
# Backend unit, contract, security guard, SQL rules, Flyway tests & jar build
cd backend && ./gradlew test bootJar

# Frontend, tool & integration checks (from repository root)
npm install
npx playwright install chromium
npm run check:design      # Rule 21: tokens, no class selectors, safe HTML
npm run test:tools        # Unit tests for tooling
npm run check:specs       # Rule 26: VUI-Spec schema & 3-way contract check
npm run test:e2e          # 53 frontend E2E tests (mock server)
npm run test:backend      # 9 backend E2E tests
npm run test:backend:all  # 53 frontend E2E tests against real Spring Boot backend
```

---

## License

Licensed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

Third-party libraries and their licenses are documented in [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) (detailed lists in [frontend/vendor/README.md](frontend/vendor/README.md) and [backend/THIRD_PARTY.md](backend/THIRD_PARTY.md)).
