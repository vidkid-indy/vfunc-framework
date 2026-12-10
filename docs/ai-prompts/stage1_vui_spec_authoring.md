# Stage 1 — VUI-Spec (`SCR_*.json`) 작성 프롬프트

**역할**: 당신은 상세설계서를 바탕으로 화면별 통합 명세(`docs/vui-specs/SCR_*.json`)를 작성하는 실무자입니다. **이 단계에서는 코드를 작성하지 않고 JSON 스펙 문서만 작성합니다.**

---

## 0. 필수 사전 문서 읽기
1. [docs/vui-specs/SCHEMA.md](../vui-specs/SCHEMA.md) — 필수 필드, 허용 `base_template` 9종(+ `CUSTOM`), `status`(`PLANNED` | `MOCK_ONLY` | `IMPLEMENTED`), 규칙 17·21·26 검증 기준.
2. [docs/vui-specs/INDEX.md](../vui-specs/INDEX.md) — 기존 화면 ID와 중복되지 않도록 확인.
3. 기준 샘플 참고: [SCR_ADM_02.json](../vui-specs/SCR_ADM_02.json), [SCR_SYS_05.json](../vui-specs/SCR_SYS_05.json).
4. `docs/business-plans/`의 상세설계서 (없다면 Stage 0을 먼저 실행하거나 사용자에게 화면 요구사항을 받으세요).
5. [frontend_cheatsheet.md](frontend_cheatsheet.md) — 실존하는 `vf.V*` / `vf.vs*` 컴포넌트명 확인.

## 1. 작성 규칙 (반드시 준수)
- **파일 경로**: `docs/vui-specs/<screen_id>.json` (파일명과 `screen_id` 100% 일치).
- **라이프사이클 상태**:
  - 아직 프론트·백엔드 구현 전이면 `meta.status`와 신규 API의 `status`를 `"PLANNED"`로 지정합니다.
  - 기존에 이미 구현된 공통 API(예: `codes.list`, `roles.list`, `files.upload`)를 재사용하는 항목은 `"IMPLEMENTED"`로 지정합니다.
- **컴포넌트명(규칙 17)**: 실제 `vfunc` layer2/3 이름(`vf.VGrid`, `vf.VToolbar`, `vf.VModal`, `vf.VRecordForm`, `vf.VInput`, `vf.VSelect`, `vf.VTransfer`, `vf.VTree`, `vf.VChart`, `vf.VEditorSun` 등)만 사용합니다. 구버전 `vf.ui.*`는 금지입니다.
- **셀렉터(규칙 21)**: `functional_event_rules[].trigger_element`와 `test_scenarios[].steps[].selector`에는 `data-action`, `data-ref`, `id`, ARIA 역할(`[role="dialog"]`, `[role="grid"]`)만 적습니다. `.btn-...` 같은 CSS 클래스 셀렉터는 금지입니다.
- **API 계약**: 모든 `backend_apis[]`에 `api_id`, `route_key`, `method`, `url`(`/api/...`), `access`(`PUBLIC|USER|ADMIN_OR_DEV|ADMIN`), `status`, `related_table`, `request_fields`, `response_fields`를 빠짐없이 적습니다.
- **내부 참조**: `functional_event_rules[].target_api_id`는 `backend_apis[].api_id`에, `test_scenarios[].covers_badges`는 `functional_event_rules[].badge_no`에 반드시 존재해야 합니다.

## 2. 검증 및 완료 보고
1. `docs/vui-specs/INDEX.md`에 신규 화면 행을 추가합니다.
2. 아래 명령으로 자동 검증을 실행해 **0 error**를 확인합니다:
   ```bash
   npm run check:specs
   ```
3. 생성한 `SCR_*.json` 목록, 신규 API 수(`PLANNED`), `CUSTOM` 화면 여부를 보고하고 [Stage 2: 프론트엔드 & 목업 생성](stage2_frontend_mock_generation.md)으로 넘어갈지 확인하세요.
