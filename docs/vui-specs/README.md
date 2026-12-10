# VUI-Specs (`docs/vui-specs/`)

Screen-level UI, API, permission, and E2E test specifications (`SCR_*.json`) for `vfunc.product.simple`.

`vfunc.product.simple`의 화면별 UI·API·권한·E2E 테스트 통합 스펙(`SCR_*.json`)을 관리하는 폴더입니다.

- 전체 화면 목록 및 스펙 현황 → [INDEX.md](INDEX.md)
- JSON 스키마 및 규칙 → [SCHEMA.md](SCHEMA.md)

## Workflow / 적용 흐름

### 1) 풀스택 동시 개발 (기본)
1. **스펙 작성**: `docs/vui-specs/SCR_<MODULE>_<NN>.json` 작성 (`backend_apis[].status`: `"IMPLEMENTED"`).
2. **백엔드 적용**: `backend/`에 `Calls.java`, Controller, Service, Mapper, SQL, JUnit 테스트 구현.
3. **프론트엔드 적용**: `frontend/`에 `js/api/routes.js`, `js/forms/`, `js/dialogs/`, `js/mock/`, `locales/{ko,en}.json` 구현.
4. **검증**: `npm run check:specs`, `npm run check:design`, `./gradlew test`, `npm run test:e2e`, `npm run test:backend:all`.

### 2) 프론트 목업 선행 개발 (Mock-First → 백엔드 후속 연동)
실무에서 프론트엔드 화면과 목업(`js/mock/`)을 먼저 구현하고 백엔드를 나중에 붙이는 경우, `meta.status`와 `backend_apis[].status`로 단계를 구분합니다.

1. **설계 단계 (`"PLANNED"`)**: 스펙만 먼저 작성. `validate-vui-specs.mjs`가 스키마·컴포넌트·셀렉터·내부 참조를 검사합니다(`routes.js`·`Calls.java` 미등록 허용).
2. **프론트 목업 선행 단계 (`"MOCK_ONLY"`)**: 프론트엔드(`routes.js`, `js/mock/`, Form/Dialog, Mock E2E)를 먼저 구현. `validate-vui-specs.mjs`는 `routes.js` 등록·일치를 강제하고, `Calls.java` 미등록은 안내(note)로 통과시킵니다.
   > 참고: 백엔드 `ContractTest`는 `routes.js`와 `Calls.java`의 1:1 일치를 검사하므로, 백엔드 구현 전 브랜치에서는 프론트 Mock E2E(`npm run test:e2e`)와 `npm run check:specs`로 검증하고, `main` 병합 또는 백엔드 연동 시점에 `Calls.java`와 백엔드 구현을 추가해 `"IMPLEMENTED"`로 전환합니다.
3. **백엔드 연동 완료 (`"IMPLEMENTED"`)**: `Calls.java`와 백엔드 구현 완료 후 `status`를 `"IMPLEMENTED"`로 변경. `validate-vui-specs.mjs`가 `routes.js`와 `Calls.java`(메서드·경로·접근권한) 3자 일치를 강제합니다.

## Rules / 준수 규칙

- `vfunc` 공식 컴포넌트/클래스명만 사용합니다(`vf.VSearchGridForm`, `vf.VGrid`, `vf.VModal`, `vf.VRecordForm`, `vf.vsInput` 등; 구버전 `vf.ui.*` 금지).
- 셀렉터는 `data-action`, `data-ref`, `id`, ARIA 역할만 사용합니다(CSS 클래스 셀렉터 금지, 규칙 21).
- 모든 `backend_apis[]`는 `access`(`PUBLIC` | `USER` | `ADMIN_OR_DEV` | `ADMIN`)와 `route_key`를 명시합니다.
