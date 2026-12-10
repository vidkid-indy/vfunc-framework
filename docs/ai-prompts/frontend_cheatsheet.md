# Frontend Cheatsheet (`vfunc` 1.4.0 + `vfunc-class` 0.8.0)

프론트엔드 업무 화면(`frontend/js/forms/*.js`) 작성 시 참조하는 실전 요약입니다.

## 1. 지원 레이아웃 템플릿 9종 (`vfunc-class` 0.8.0)

| 템플릿 | 용도 | 주요 오버라이드 훅 |
|---|---|---|
| `VSearchGridForm` | 검색 바 + 단일 그리드 (가장 흔한 목록 화면) | `getSearchFields()`, `getBodyButtonsLayout()`, `getGridColumns()`, `getGridData()`, `onGridSelect()`, `onGridRowClick()` |
| `VSearchGridGridForm` | 검색 바 + 마스터 그리드 + 디테일 그리드 | `getSearchFields()`, `getMasterGridColumns()`, `getDetailGridColumns()`, `getMasterGridData()`, `getDetailGridData()`, `onMasterGridSelect()` |
| `VSearchGridChartForm` | 검색 바 + 그리드 + 차트 | `getSearchFields()`, `getGridColumns()`, `getGridData()`, `getChartData()` |
| `VSearchBodyForm` | 검색 바 + 커스텀 본문(예: FAQ `VAccordion`) | `getSearchFields()`, `getBodyLayout()`, `refreshControls()` |
| `VTreeMasterForm` | 좌측 트리 + 우측 상세 폼 (예: 메뉴 관리) | `getBodyButtonsLayout()`, `getTreeData()`, `onTreeNodeClick()`, `getDetailLayout()` |
| `VMultiBodyForm` | 좌·우 분할 멀티 패널 (예: 역할별 메뉴 매핑) | `getLeftLayout()`, `getRightLayout()` |
| `VSingleBodyForm` | 단일 본문 화면 (예: DB 이전) | `getBodyLayout()` |
| `VDashboardForm` | KPI 카드(`VStatCard`) + 차트·목록 패널 | `getTitleLayout()`, `refreshControls()` |
| `VLoginForm` | 로그인 화면 전용 | `LoginPage.js` 참고 |

> 9종으로 표현할 수 없는 특수 레이아웃은 `SCR_*.json`에서 `layout.base_template: "CUSTOM"`으로 표기하고 `vf.VClass` 또는 `vf.VSingleBodyForm`을 확장해 구현합니다.

## 2. 자주 쓰는 컨트롤 & 앱 공통 헬퍼

- **컨트롤 (`vf.*`)**: `vf.VInput`, `vf.VSelect`, `vf.VButton`, `vf.VSelectButton`, `vf.VToolbar`, `vf.VGrid`, `vf.VTree`, `vf.VTransfer`, `vf.VAccordion`, `vf.VChart`, `vf.VListView`, `vf.VStatCard`, `vf.VFrame`, `vf.VHBox`, `vf.VEmptyState`, `vf.VModal`, `vf.VEditorSun`, `vf.VExcelSheetjs`
- **앱 공통 모듈 (`frontend/js/common/`, `dialogs/`)**:
  - `call(routeKey, params)` / `uploadFile(file, meta)` / `downloadFileUrl(id)` — `../api/client.js`
  - `editRecord({ title, fields, values, save })` — `../dialogs/RecordForm.js` (모달 폼 저장 + 오류 코드 표시)
  - `confirmAction({ title, message, confirmLabel, danger })` — `../common/confirm.js`
  - `notify(message, 'success' | 'danger')` — `../common/notify.js`
  - `describe(error)` — `../common/errors.js`
  - `listAttachments` / `uploadAttachment` / `downloadAttachment` / `deleteAttachment` / `formatBytes` — `../common/files.js`
  - `label(key)` — `../i18n.js` (사전 키 번역), `vf.t(key)` (고정 UI 문구 번역)

## 3. 절대 금지 사항 (규칙 15·20·21)

- ❌ 번들러·외부 CDN 스크립트 추가 금지 (CSP `default-src 'self'`)
- ❌ 구버전 `vf.ui.*` 호출 금지
- ❌ CSS 클래스에 이벤트/셀렉터 바인딩 금지 (`data-action`, `data-ref`, `id`, ARIA 역할만 사용)
- ❌ JS 파일 내 색상(`#...`, `rgb(...)`), 폰트, 간격 하드코딩 금지 (`var(--vf-*)` CSS 토큰만 사용)
- ❌ `innerHTML` 직접 조립 금지 (`vf.html` / `vf.tpl`만 사용, `vf.unsafeHtml`은 정화 사유 주석 필수)
- ❌ `localStorage`에 인증 토큰 저장 금지 (HttpOnly 세션 쿠키만 사용)
