# VUI-Specs (`docs/vui-specs/`)

Screen-level UI, API, permission, and E2E test specifications (`SCR_*.json`) for `vfunc.product.simple`.

`vfunc.product.simple`의 화면별 UI·API·권한·E2E 테스트 통합 스펙(`SCR_*.json`)을 관리하는 폴더입니다.

## Workflow / 적용 흐름

1. **스펙 작성**: `docs/vui-specs/SCR_<MODULE>_<NN>.json` 작성 ([SCHEMA.md](SCHEMA.md) 준수).
2. **스펙 검증**: `npm run check:specs` 실행 — 필수 필드, `vfunc` layer2/3 템플릿·컴포넌트명, 규칙 21 셀렉터, API 계약(`routes.js`·`Calls.java`) 대조.
3. **백엔드 적용**: `backend/`에 `Calls.java`, Controller, Service, Mapper, SQL, JUnit 테스트(계약·권한·흐름) 구현.
4. **프론트엔드 적용**: `frontend/`에 `js/api/routes.js`, `js/forms/`, `js/dialogs/`, `js/mock/`, `locales/{ko,en}.json` 구현.
5. **테스트 검증**: 스펙의 `test_scenarios`를 바탕으로 Playwright E2E 추가 후 `npm run test:e2e`, `npm run test:backend:all`, `npm run check:design` 통과 확인.

## Rules / 준수 규칙

- `vfunc` 공식 컴포넌트/클래스명만 사용합니다(`vf.VSearchGridForm`, `vf.VGrid`, `vf.VModal`, `vf.VRecordForm`, `vf.vsInput` 등; 구버전 `vf.ui.*` 금지).
- 셀렉터는 `data-action`, `data-ref`, `id`, ARIA 역할만 사용합니다(CSS 클래스 셀렉터 금지, 규칙 21).
- 모든 `backend_apis[]`는 `access`(`PUBLIC` | `USER` | `ADMIN_OR_DEV` | `ADMIN`)와 `route_key`를 명시합니다.
