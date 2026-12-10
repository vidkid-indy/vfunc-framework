# START_HERE — vfunc-framework 시작 가이드

> **AI 에이전트에게**: 사용자가 `"시작해 볼까?"` 또는 `"START_HERE.md를 읽고 시작해줘"`라고 요청하면, 먼저 `CLAUDE.md`(또는 `AGENTS.md`)의 핵심 규칙을 숙지한 뒤 아래 **3가지 시작 경로**를 사용자에게 제시하고 어떤 경로로 진행할지 확인하세요. 승인을 받기 전에는 코드를 작성하지 않습니다.

---

## 1. 이 폴더 안에 무엇이 있나요?

- `frontend/` — 빌드 없는 Vanilla JS (`vfunc` 1.4.0 + `vfunc-class` 0.8.0) 관리자·포털 앱 + 브라우저 내 SQLite 모의 서버(`sql.js`)
- `backend/` — Java 17 + Spring Boot 4 + MyBatis + Flyway + Redis(선택) 백엔드 (`vfunc.framework`)
- `docs/vui-specs/` — 화면별 UI·API·권한·테스트 통합 스펙(`SCR_*.json`) 및 스키마([SCHEMA.md](docs/vui-specs/SCHEMA.md))
- `docs/ai-prompts/` — 기획(0단계) → VUI-Spec(1단계) → 프론트 목업(2단계) → 백엔드 실연동(3단계) LLM 프롬프트 킷
- `tools/` — 디자인 규칙 검사기(`design-check.mjs`), VUI-Spec 3자 검증기(`validate-vui-specs.mjs`), E2E 헬퍼
- `Dockerfile` / `docker-compose.yml` / `deploy/nginx/` — Nginx + App + MariaDB 11.4 + Redis 7 풀 클러스터 배포 구성

---

## 2. 어떤 작업으로 시작할까요?

### 경로 A. 새 업무 시스템 처음부터 기획 → 구현 (Stage 0 → 3)
원시 아이디어에서 업무기획서·상세설계서·화면 스펙·프론트 목업·백엔드까지 단계별로 만듭니다.
1. [Stage 0: 업무 기획 & 상세설계](docs/ai-prompts/stage0_business_planning.md)
2. [Stage 1: VUI-Spec JSON 작성](docs/ai-prompts/stage1_vui_spec_authoring.md)
3. [Stage 2: 프론트엔드 & 목업 생성 (`MOCK_ONLY`)](docs/ai-prompts/stage2_frontend_mock_generation.md)
4. [Stage 3: 백엔드 실연동 (`IMPLEMENTED`)](docs/ai-prompts/stage3_backend_implementation.md)

### 경로 B. 기존 앱에 신규 업무 화면 1개 추가 (Stage 1 → 3)
이미 요구사항이 정리된 화면을 바로 `docs/vui-specs/SCR_<모듈>_<번호>.json`으로 정의하고 프론트(목업 선행 가능) → 백엔드 순으로 붙입니다.
- [Stage 1 프롬프트](docs/ai-prompts/stage1_vui_spec_authoring.md)부터 시작하세요.

### 경로 C. 먼저 로컬에서 실행하고 동작 확인하기
- **간단 독립 버전 (JDK 17+만 필요, DB/Docker 불필요)**:
  ```bash
  cd backend && ./gradlew bootRun
  ```
  브라우저에서 `http://127.0.0.1:8080/` 접속 (데모 계정: `admin` / `Admin!2345`, `user` / `User!2345`, `dev` / `Dev!23456`).
- **프론트엔드 모의 모드 단독 실행**:
  ```bash
  python -m http.server 8080
  ```
  브라우저에서 `http://localhost:8080/frontend/` 접속.
- **풀 클러스터 버전 (Docker 환경: Nginx + App + MariaDB 11.4 + Redis 7)**:
  ```bash
  cp .env.example .env   # VFUNC_SECRET(32자 이상)과 DB 비밀번호 설정
  docker compose up --build
  ```

---

## 3. 작업 후 필수 검증 명령

```bash
npm run check:design      # 규칙 21: 디자인 토큰, 클래스 셀렉터 금지, 안전 HTML
npm run test:tools        # 도구 단위 테스트
npm run check:specs       # 규칙 26: VUI-Spec 스키마 & 3자 계약 검증
npm run test:e2e          # 프론트엔드 모의 서버 E2E
cd backend && ./gradlew test bootJar   # 백엔드 JUnit + API 계약·권한·SQL 규칙·Flyway
npm run test:backend      # 백엔드 E2E
```
