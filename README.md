# vfunc.product.simple

A full-stack admin and business web application built with **vfunc.js** (layer 1–3, no-build Vanilla JS) on the front end and **Spring Boot + MyBatis** on the back end, managed with screen-level UI specifications (`docs/vui-specs/`).

**vfunc.js**(layer1~3, 노빌드 Vanilla JS) 프론트엔드와 **Spring Boot + MyBatis** 백엔드로 구성된 풀스택 관리자·업무 애플리케이션입니다. 화면별 UI 스펙(`docs/vui-specs/`)을 단일 원본으로 프론트엔드와 백엔드를 함께 고도화합니다.

## Structure / 구조

- `frontend/` — No-build Vanilla JS (ESM) application on `vfunc` 1.4.0 + `vfunc-class` 0.8.0 (`vendor/vfunc/`), with an in-page SQLite mock server (`sql.js`) and HTTP mode (`?mode=http`). / `vfunc` 기반 노빌드 프론트엔드 (모의 서버 + HTTP 모드).
- `backend/` — Java 17 + Gradle + Spring Boot 4 + MyBatis (H2 demo / MySQL prod), serving `frontend/` from the same origin (`/`). / 같은 출처(`/`)에서 프론트엔드를 서빙하는 백엔드.
- `docs/vui-specs/` — Screen-level UI, API, permission, and test specifications (`SCR_*.json`). / 화면별 UI·API·권한·테스트 통합 스펙.
- `tools/` — Design rule checker (`design-check.mjs`), UI spec validator (`validate-vui-specs.mjs`), E2E helpers (`e2e/`), and `vfunc` vendor sync helper (`sync-vfunc.mjs`).

## Quick Start / 빠른 시작

### Full stack (Backend + Frontend) / 풀스택 실행 (JDK 17+)
```bash
cd backend
./gradlew bootRun
```
Open `http://127.0.0.1:8080/` (redirects to `/?mode=http`, demo profile with in-memory H2).
Demo accounts (demo profile only): `admin` / `Admin!2345`, `user` / `User!2345`, `dev` / `Dev!23456`.

### Full stack with Docker Compose (MariaDB 11 + Redis 7) / Docker Compose 실행
```bash
cp .env.example .env   # fill in SIMPLEBACKEND_SECRET (32+ chars) and DB passwords
docker compose up --build
```
Open `http://localhost:8080/`.

### Frontend only (Mock mode) / 프론트엔드 단독 실행 (모의 서버)
```bash
python -m http.server 8080
```
Open `http://localhost:8080/frontend/`.

## Verification / 검증

```bash
# Backend unit, contract, security guard, SQL rule tests & jar build
cd backend && ./gradlew test bootJar

# Frontend & integration checks (from repository root)
npm install
npx playwright install chromium
npm run check:design
npm run check:specs
npm run test:e2e
npm run test:backend
npm run test:backend:all
```

## License / 라이선스

Apache License 2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE).
Third-party licenses: [frontend/vendor/README.md](frontend/vendor/README.md) and [backend/THIRD_PARTY.md](backend/THIRD_PARTY.md).
