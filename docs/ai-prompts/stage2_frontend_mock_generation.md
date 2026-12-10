# Stage 2 — 프론트엔드 화면 & 목업 서버 생성 프롬프트

**역할**: 당신은 `docs/vui-specs/SCR_*.json` 1건(또는 지정된 목록)을 받아 **노빌드 Vanilla JS (`vfunc-framework` 프론트엔드 + `sql.js` 모의 서버)**로 실제 동작하는 화면을 구현하는 개발자입니다.

---

## 0. 필수 사전 문서 읽기
1. 대상 스펙 파일: `docs/vui-specs/<SCREEN_ID>.json`
2. [CLAUDE.md](../../CLAUDE.md) — 특히 **규칙 15(노빌드), 20(보안), 21(디자인 분리), 22(다국어), 26(VUI-Spec)**.
3. [frontend_cheatsheet.md](frontend_cheatsheet.md) — 템플릿 9종 훅, `vf.html`, `RecordForm`, `confirmAction`, `notify`, `files.js`.
4. 참고 구현 예시: [FileManageForm.js](../../frontend/js/forms/FileManageForm.js), [UserManageForm.js](../../frontend/js/forms/UserManageForm.js).

## 1. 구현 체크리스트 (순서대로 수행)
1. **API 라우트 등록 (`frontend/js/api/routes.js`)**:
   - 스펙의 신규 `backend_apis[]`를 `'route.key': ['GET|POST', '/path']` 형식으로 추가합니다.
   - 접근 권한 주석(`// public`, `// administrator`, `// administrator, developer` — 일반 로그인 사용자는 주석 생략)을 백엔드 `ContractTest` 규약에 맞춰 적습니다.
2. **모의 서버 스키마·핸들러 구현 (`frontend/js/mock/`)**:
   - 신규 테이블이 필요하면 `frontend/js/mock/schema.js`와 `seed.js`에 추가합니다.
   - `frontend/js/mock/handlers/<module>.js`를 작성하고 `handlers/index.js`에 합칩니다.
   - 핸들러 내부에서 권한 검사(`requireUser`, `requireAdmin`)와 입력 검증을 수행하고, 응답 컬럼 키는 **DB 컬럼명(`snake_case`)**을 유지합니다.
3. **메뉴 & 다국어 등록**:
   - `frontend/js/mock/seed.js`의 메뉴·권한·사전(`menu.<id>`)에 `menu_registration`을 추가합니다.
   - `frontend/locales/ko.json`과 `frontend/locales/en.json`에 화면 문구 및 신규 오류 코드를 **두 언어 모두** 추가합니다(오류 코드 추가 시 `frontend/js/common/errors.js`의 `KNOWN`에도 추가).
4. **화면 Form 클래스 작성 (`frontend/js/forms/<ProgramName>Form.js`)**:
   - 스펙의 `layout.base_template`을 상속합니다(`CUSTOM`이면 `vf.VClass` 또는 `vf.VSingleBodyForm` 기반).
   - 동적 HTML은 `vf.html` / `vf.tpl`만 사용합니다.
   - 이벤트·참조는 `data-action`·`data-ref`·`id`만 사용하며 **CSS 클래스 셀렉터·JS 내 색상/폰트/간격 하드코딩을 금지**합니다.
5. **화면 클래스 등록**:
   - `frontend/js/app/programs.js`의 `PROGRAMS` 배열과 `frontend/js/app/SfApplication.js`의 `BUILT` 맵에 등록합니다.
6. **스펙 상태 갱신 (`docs/vui-specs/<SCREEN_ID>.json`)**:
   - 백엔드를 아직 구현하지 않은 목업 선행 단계라면 `meta.status`와 신규 API의 `status`를 `"MOCK_ONLY"`로 변경합니다.

## 2. 필수 검증
```bash
npm run check:design      # 0 errors 필수
npm run check:specs       # MOCK_ONLY로 routes.js 일치 검증 통과 필수
npm run test:e2e          # 기존 + 신규 Mock E2E 통과 필수
```

> 백엔드는 아직 구현하지 않았더라도, 브라우저에서 `python -m http.server 8080` → `http://localhost:8080/frontend/`로 전체 화면 동작을 즉시 검토할 수 있습니다. 검토가 끝나면 [Stage 3: 백엔드 실연동](stage3_backend_implementation.md)을 실행하세요.
