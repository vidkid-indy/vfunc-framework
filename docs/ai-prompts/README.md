# AI Prompt Kit (`docs/ai-prompts/`)

`vfunc-framework`에서 **기획 → VUI-Spec → 프론트엔드(목업 선행) → 백엔드 실연동**까지 AI 에이전트와 단계별로 업무 화면을 개발하기 위한 프롬프트 킷입니다.

## 전체 파이프라인

```text
[Stage 0] 원시 아이디어 → docs/business-plans/<시스템명>_업무기획서.md + 상세설계서.md
    ↓
[Stage 1] 상세설계서 → docs/vui-specs/SCR_<모듈>_<NN>.json  (npm run check:specs)
    ↓
[Stage 2] SCR_*.json → frontend/ (Form + Mock + 메뉴 + 다국어, MOCK_ONLY 완결)
    ↓                  (npm run check:design && npm run check:specs && npm run test:e2e)
[Stage 3] SCR_*.json → backend/ (Flyway + Calls.java + Controller/Service/Mapper + JUnit, IMPLEMENTED 전환)
                       (./gradlew test bootJar && npm run check:specs && npm run test:backend:all)
```

## 파일 목록

| 파일 | 단계 / 용도 |
|---|---|
| [stage0_business_planning.md](stage0_business_planning.md) | **0단계**: 업무기획서·상세설계서 작성 (코드 작성 금지) |
| [stage1_vui_spec_authoring.md](stage1_vui_spec_authoring.md) | **1단계**: 화면별 `docs/vui-specs/SCR_*.json` 작성 (`SCHEMA.md` 준수) |
| [stage2_frontend_mock_generation.md](stage2_frontend_mock_generation.md) | **2단계**: 프론트엔드 Form + 목업 서버 + 메뉴·다국어 생성 (`MOCK_ONLY` 완결) |
| [stage3_backend_implementation.md](stage3_backend_implementation.md) | **3단계**: Flyway + `Calls.java` + Spring Boot/MyBatis 실연동 (`IMPLEMENTED` 전환) |
| [frontend_cheatsheet.md](frontend_cheatsheet.md) | `vfunc` 1.4.0 + `vfunc-class` 0.8.0 템플릿·훅·규칙 레퍼런스 |
| [backend_cheatsheet.md](backend_cheatsheet.md) | `vfunc.framework` 백엔드 보안·MyBatis·Flyway·파일·Redis 패턴 레퍼런스 |

## 사용 팁

- **목업 선행 개발(Mock-First)**: Stage 2까지 먼저 완료해 브라우저에서 화면·UX·데이터 흐름을 검증한 뒤, 확정된 스펙으로 Stage 3 백엔드를 붙이는 흐름을 권장합니다.
- **검증 자동화**: 각 단계 끝에는 반드시 `npm run check:specs`, `npm run check:design`, `npm run test:e2e`, `cd backend && ./gradlew test`로 자동 검증합니다.
