# vfunc-framework

[English](README.md) | **한국어**

**vfunc.js**(layer 1–3, 노빌드 Vanilla JS) 프론트엔드와 **Spring Boot 4 + MyBatis + Flyway** 백엔드로 구성된 풀스택 관리자·업무 웹 애플리케이션 프레임워크입니다. 화면별 UI 스펙(`docs/vui-specs/`)을 단일 원본으로 프론트엔드와 백엔드를 일관되게 개발·고도화합니다.

- **버전**: `0.5.1`
- **홈페이지 & 라이브 데모**: https://vidkid-indy.github.io/vfunc-framework/ (라이브 데모: https://vidkid-indy.github.io/vfunc-framework/demo/)
- **라이선스**: Apache-2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE), [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md))
- **저장소**: https://github.com/vidkid-indy/vfunc-framework

---

## 4단계로 AI와 함께 시작하기

1. **저장소 클론 (또는 릴리스 ZIP 다운로드)**: `git clone https://github.com/vidkid-indy/vfunc-framework.git`
2. **폴더 열기**: 작업할 IDE(Claude Code, Antigravity, Cursor, Codex 등)에서 저장소 루트 폴더를 엽니다.
3. **AI 새 세션 시작**: 코딩 에이전트 새 대화를 엽니다.
4. **딱 한 문장 입력**:
   ```text
   시작해 볼까?
   ```
   *(더 명확하게 지정하려면 `START_HERE.md를 읽고 시작해줘`)* — 에이전트가 [START_HERE.md](START_HERE.md), [CLAUDE.md](CLAUDE.md), [docs/ai-prompts/](docs/ai-prompts/README.md)를 읽고 **Stage 0(업무기획·상세설계) → Stage 1(VUI-Spec) → Stage 2(프론트·목업 선행) → Stage 3(백엔드 실연동)** 중 원하는 경로로 바로 안내합니다.

---

## 주요 특징

- **노빌드 Vanilla JS 프론트엔드 (`frontend/`)**: `vfunc` 1.4.0 + `vfunc-class` 0.8.0(`frontend/vendor/vfunc/`) 기반 순수 ES 모듈. 번들러 없음, 외부 CDN 요청 0, 엄격한 CSP, `var(--vf-*)` 디자인 토큰 분리.
- **목업 선행(Mock-First) + 실제 HTTP 이중 모드**: 브라우저 내 WebAssembly SQLite 모의 서버(`sql.js`)로 즉시 화면을 개발·검증할 수 있으며, `?mode=http`로 동일한 67개 API 계약의 Spring Boot 백엔드에 바로 연결됩니다.
- **보안 우선 백엔드 (`backend/`)**: Java 17, Spring Boot 4, MyBatis, Flyway(`V1__init_schema.sql`), H2(demo) / MariaDB 11·MySQL 8(prod). `Calls.java` 호출표 기반 기본 거부, `HttpOnly`·`SameSite=Strict` 세션 쿠키, CSRF 방어(`ApiGuardFilter`), OWASP HTML 정화, `#{}` 전용 SQL 바인딩(`SqlRulesTest`).
- **화면 스펙 주도 개발 (`docs/vui-specs/`)**: 화면별 레이아웃·권한·메뉴·API 계약·UI 요소·이벤트·E2E 시나리오를 `SCR_*.json`으로 관리합니다. `PLANNED` → `MOCK_ONLY` → `IMPLEMENTED` 라이프사이클과 3자 자동 검증(`routes.js` ↔ `Calls.java` ↔ `programs.js`)을 지원합니다.
- **멀티 PC & Docker 친화 구조**: Docker/DB가 없는 PC에서도 JDK 17 + Node만으로 즉시 개발·테스트(`demo` 내장 H2)할 수 있고, Docker 환경에서는 `docker compose up --build`로 `App + MariaDB 11.4 + Redis 7`을 한 번에 띄웁니다. GitHub Actions CI가 실제 MariaDB 마이그레이션·Docker 빌드·3종 브라우저 E2E·시크릿 스캔을 자동 검증합니다.

---

## 저장소 구조

```text
vfunc-framework/
├── frontend/                  # 노빌드 Vanilla JS (ESM) 앱 + sql.js 모의 서버 + Playwright E2E
│   ├── index.html
│   ├── css/  js/  locales/
│   ├── vendor/                # vfunc (1.4.0 / 0.8.0), sql.js, SunEditor, SheetJS (라이선스 포함)
│   └── test/e2e/              # 모의 서버·실제 백엔드 겸용 E2E 53개
├── backend/                   # Java 17 + Gradle + Spring Boot 4 + MyBatis + Flyway
│   ├── build.gradle
│   ├── src/main/resources/db/migration/   # Flyway SQL 마이그레이션 (V1__init_schema.sql)
│   ├── src/test/java/         # JUnit 74개 (계약·보안가드·권한매트릭스·SQL규칙·Flyway)
│   └── test/e2e/              # 백엔드 전용 E2E 9개
├── docs/vui-specs/            # 화면별 UI-API-테스트 스펙 (SCHEMA.md, INDEX.md, SCR_*.json)
├── tools/                     # design-check.mjs, validate-vui-specs.mjs, sync-vfunc.mjs, e2e/
├── Dockerfile                 # 멀티스테이지 JDK 17 -> JRE 17 비루트 이미지
├── docker-compose.yml         # App + MariaDB 11.4 + Redis 7
└── .github/workflows/ci.yml   # 규칙검사, 3브라우저 E2E, 백엔드 E2E, MariaDB+Docker, gitleaks
```

---

## 기본 내장 모듈 (20개 화면, 67개 API)

- **인증·계정**: 로그인(5회 실패 잠금), 회원가입(실시간 비밀번호 정책 검사), 6자리 OTP 인증, 비밀번호 재설정, 마이페이지, 약관·개인정보처리방침, 오픈소스 라이선스 안내.
- **관리**: 역할별 대시보드, 공통 코드 관리, 사용자 관리(검색·승인·잠금해제·삭제), 역할 관리, 역할별 메뉴 매핑, 계층형 메뉴 관리.
- **콘텐츠**: 공지사항(예약 팝업), 자유게시판, FAQ(아코디언), Q&A(비밀글·관리자 답변), SunEditor + OWASP 허용 목록 HTML 정화.
- **시스템·운영**: 시스템 설정, 다국어 버전별 시스템 문구, 다국어 사전, 라이선스 관리, API 목록·이력 관리(SheetJS 엑셀 내보내기/가져오기), 배치 작업·개인정보 감사 로그, 접속 로그, 메뉴 사용 로그.

---

## 빠른 시작

### 1. 로컬 개발 실행 (JDK 17+, DB/Docker 불필요)
```bash
cd backend
./gradlew bootRun
```
브라우저에서 `http://127.0.0.1:8080/` 접속(`/index.html?mode=http`로 이동, 내장 H2 MySQL 모드 + Flyway 자동 적용).

데모 계정 (`demo` 프로필 전용 — 운영 프로필에서는 기동 차단):
- `admin` / `Admin!2345` (관리자)
- `user` / `User!2345` (일반 사용자)
- `dev` / `Dev!23456` (개발자)

### 2. Docker 단일 컨테이너 실행 (간단 단독 버전, 어느 PC에서든 실행)
저장소 클론이나 Java 설치 없이 바로 실행 (`linux/amd64` · `linux/arm64` 멀티아키텍처):
```bash
docker run --rm -p 8080:8080 \
  -e SPRING_PROFILES_ACTIVE=demo \
  -e SERVER_ADDRESS=0.0.0.0 \
  -e VFUNC_ALLOWED_ORIGINS=http://localhost:8080,http://127.0.0.1:8080 \
  ghcr.io/vidkid-indy/vfunc-framework:latest
```
또는 로컬 소스에서 `.env` 설정 없이 바로 빌드·실행:
```bash
docker compose -f docker-compose.standalone.yml up --build
```
브라우저에서 `http://localhost:8080/` 접속 (실제 Spring Boot 백엔드 + 내장 H2 DB + 프론트엔드 + 파일 업로드 모두 동작).

### 3. 풀버전 Docker Compose 실행 (Nginx + App + MariaDB 11.4 + Redis 7)
```bash
cp .env.example .env
# .env 파일에 32자 이상의 VFUNC_SECRET과 DB 비밀번호 입력
docker compose up --build
```
브라우저에서 `http://localhost:8080/` 접속.

### 3. 프론트엔드 단독 실행 (모의 서버)
```bash
python -m http.server 8080
```
브라우저에서 `http://localhost:8080/frontend/` 접속.

---

## 스펙 주도 화면 개발 (`docs/vui-specs/`)

신규 업무 화면은 [docs/vui-specs/README.md](docs/vui-specs/README.md)와 [docs/vui-specs/SCHEMA.md](docs/vui-specs/SCHEMA.md) 절차에 따라 개발합니다.

1. 신규 화면마다 `docs/vui-specs/SCR_<모듈>_<번호>.json`을 생성합니다(기본 포함된 6개 `SCR_*.json`은 기준 샘플입니다).
2. **프론트 목업 선행 개발** 시 신규 API에 `"status": "MOCK_ONLY"`를 지정하면, 백엔드 구현 전에도 `npm run check:specs`가 `frontend/js/api/routes.js` 일치를 검증하며 통과합니다.
3. 백엔드(`Calls.java`, Controller, Service, Mapper, Flyway 마이그레이션) 구현 완료 후 `"status": "IMPLEMENTED"`로 전환하면 프론트·백엔드 3자 계약 일치가 강제됩니다.

---

## 검증 명령

```bash
# 백엔드 단위·계약·보안가드·SQL규칙·Flyway 테스트 및 jar 빌드
cd backend && ./gradlew test bootJar

# 프론트엔드·도구·통합 검증 (저장소 루트에서)
npm install
npx playwright install chromium
npm run check:design      # 규칙 21: 디자인 토큰, 클래스 셀렉터 금지, 안전 HTML
npm run test:tools        # 도구 단위 테스트
npm run check:specs       # 규칙 26: VUI-Spec 스키마 및 3자 계약 검증
npm run test:e2e          # 프론트엔드 E2E 53개 (모의 서버)
npm run test:backend      # 백엔드 전용 E2E 9개
npm run test:backend:all  # 프론트엔드 E2E 53개를 실제 Spring Boot 백엔드 대상으로 실행
```

---

## 라이선스

**Apache License, Version 2.0** 라이선스를 따릅니다. 자세한 내용은 [LICENSE](LICENSE)와 [NOTICE](NOTICE)를 참고하세요.

서드파티 라이브러리 목록과 라이선스는 [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)에 정리되어 있습니다(세부 내역: [frontend/vendor/README.md](frontend/vendor/README.md), [backend/THIRD_PARTY.md](backend/THIRD_PARTY.md)).
