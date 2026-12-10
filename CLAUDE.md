# CLAUDE.md

이 파일은 AI 에이전트(Claude Code 등)가 이 저장소에서 작업할 때 따르는 규칙입니다. 기여자와 기여자의 AI 도구도 같은 규칙을 따릅니다. `AGENTS.md`는 다른 에이전트용 진입점이며 이 파일을 정본으로 가리킵니다.

사용자가 `"시작해 볼까?"` 또는 `"START_HERE.md를 읽고 시작해줘"`라고 요청하면, 루트의 `START_HERE.md`와 `docs/ai-prompts/README.md`를 읽고 시작 경로(Stage 0~3 또는 로컬 실행)를 안내합니다.

메인테이너 전용 규칙(기록 절차, 내부 문서)은 비공개 폴더 `internal/`에 있으며, 작업 폴더에 `internal/`이 있을 때만 아래 줄로 불러옵니다. 없으면 무시합니다.

@internal/CLAUDE.md

## 언어

- 대화 응답과 커밋 메시지는 **한국어**로 씁니다. 코드 식별자와 기술 용어는 영어를 유지합니다. 외부 기여자는 영어로 써도 됩니다.
- **공개 산출물**(README, 문서, 스펙 안내)은 **한국어·영어 병기**를 권장하며, 문서는 한국어를 원본으로 둡니다.
- **소스 코드 주석과 콘솔·서버 로그는 영어**로 씁니다.

## 이 프로젝트는 무엇인가

**vfunc-framework** — `vfunc.js`(layer1~3) 기반 프론트엔드(`frontend/`)와 Spring Boot + MyBatis 백엔드(`backend/`)로 구성된 완성형 관리자·업무 애플리케이션입니다. 라이선스는 Apache-2.0입니다.

- 프론트엔드(`frontend/`): 빌드 도구가 필요 없는 순수 Vanilla JS(ESM) + `vfunc` 1.4.0 / `vfunc-class` 0.8.0(`vendor/vfunc/`). 오프라인 모의 서버(`sql.js`)와 실제 HTTP 모드(`?mode=http`)를 모두 지원합니다.
- 백엔드(`backend/`): Java 17 + Gradle + Spring Boot 4 + MyBatis + H2/MySQL. 프론트엔드를 같은 출처(`/`)에서 서빙하며 `Calls.java` 호출표 기반 기본 거부 보안을 적용합니다.
- UI 스펙(`docs/vui-specs/`): 화면별 레이아웃·권한·메뉴·API 계약·UI 요소·검증 규칙·이벤트·테스트 시나리오를 정의하는 JSON 단일 원본(`SCR_*.json`)입니다.

## 저장소 구조

| 경로 | 용도 |
|---|---|
| `frontend/` | Vanilla JS + `vfunc` layer3 프론트엔드 앱 (`index.html`, `css/`, `js/`, `locales/`, `vendor/`, `test/e2e/`) |
| `backend/` | Spring Boot + MyBatis 백엔드 앱 (`build.gradle`, `src/`, `test/e2e/`, `THIRD_PARTY.md`) |
| `docs/vui-specs/` | 화면별 UI-API-테스트 스펙(`SCR_*.json`), 스키마(`SCHEMA.md`), 워크플로우(`README.md`) |
| `tools/` | E2E 공용 헬퍼(`e2e/`), 디자인 규칙 검사기(`design-check.mjs`), 스펙 검증기(`validate-vui-specs.mjs`), `vfunc` 동기화(`sync-vfunc.mjs`) |
| `internal/` | 메인테이너 전용 비공개 문서·규칙 (`.gitignore` 제외, 공개 저장소에 없음) |

## 규칙

> 번호는 원본 `vfunc` 규칙 체계와 일관성을 유지합니다.

### 15. 빌드 원칙
- **프론트엔드는 빌드가 필요 없습니다.** Vanilla JS(ESM)와 미리 빌드된 `vendor/` 자산을 그대로 서빙합니다. 프론트엔드에 번들러·트랜스파일러를 도입하지 않습니다.
- **백엔드(`backend/`)**는 Java 17 + Gradle + Spring Boot + JUnit을 사용합니다.
- 테스트 및 품질 검사 도구는 Node 내장 테스트 러너(`node --test`), Playwright, `tools/design-check.mjs`, `tools/validate-vui-specs.mjs`만 사용합니다.

### 17. 네임스페이스 (`vfunc` 규약)
- 전역 `vf` 네임스페이스를 따릅니다: layer1 소문자(`vf.html`, `vf.esc`, `vf.t`), layer2 `vs*`(문자열)/`vf*`(인스턴스), layer3 `V*`(PascalCase 클래스).
- 프론트엔드 앱 코드는 ES 모듈로 구성하며, `vf.*` 공식 영역을 덮어쓰지 않습니다.

### 20. 보안
- 동적 HTML은 `vf.html` 또는 `vf.tpl`로만 만듭니다. `vf.unsafeHtml`은 정화 사유 주석과 함께만 씁니다.
- URL은 `vf.safeUrl`을 거칩니다. `on*` 속성, `<script>`/`<style>` 안, 따옴표 없는 속성에 값을 보간하지 않습니다.
- `eval`, `new Function`, 문자열 `setTimeout`은 금지입니다.
- `escapeHtml`을 로컬에 다시 구현하지 않고 `vf.esc`를 씁니다.
- 권한 검사는 서버(`backend/src/.../api/Calls.java` 기본 거부 + 컨트롤러/서비스 이중 확인)에서 수행합니다. 프론트엔드 메뉴 숨김은 UX일 뿐입니다.
- 프론트엔드에 비밀값이나 로그인 토큰(`localStorage`)을 저장하지 않습니다. 인증은 `HttpOnly`·`SameSite=Strict` 세션 쿠키를 사용합니다.
- 페이지에는 `script-src`에 `'unsafe-inline'`이 없는 CSP를 유지합니다(인라인 스크립트 금지).
- 서버 SQL은 MyBatis `#{}` 바인딩만 사용합니다(`${}` 금지, `SqlRulesTest`가 검사).
- 게시물 등 사용자 HTML은 서버(OWASP Java HTML Sanitizer)와 클라이언트(`js/common/sanitize.js`) 양쪽에서 허용 목록으로 정화합니다.
- 프론트 `frontend/js/api/routes.js`와 백엔드 `Calls.java`의 API 계약은 항상 일치해야 합니다(`ContractTest`가 검사).

### 21. 디자인 분리
- 이벤트 위임 셀렉터, `ids`, `refs`는 `data-action`, `data-ref`, `id`에만 겁니다. **CSS 클래스에는 걸지 않습니다.**
- render 마크업은 구조와 의미만 담습니다. 클래스는 `<블록>__<요소>`, 상태는 `aria-*` 또는 `data-state`.
- JS에 색상·폰트·간격·그림자 값을 넣지 않습니다. 인라인 `style`은 인스턴스마다 달라지는 수치에만 씁니다.
- CSS는 `var(--vf-*)` 토큰만 참조합니다. 원시 값은 `vfunc.tokens.css`(또는 전용 토큰 파일)에만 둡니다.
- `npm run check:design`이 항상 통과해야 합니다.

### 22. 다국어
- 사용자에게 보이는 고정 문자열은 `frontend/locales/{ko,en}.json`에 두고, 동적 문구(메뉴·코드 이름)는 사전 테이블(`vf.t('dict.…')`)을 사용합니다.
- 새 키를 추가하면 `ko.json`과 `en.json`을 함께 갱신합니다.

### 23. 서드파티와 라이선스
- 프론트엔드 `vendor/` 자산은 라이선스 파일과 출처·버전을 `frontend/vendor/README.md`에 기록합니다.
- 백엔드 의존성은 `backend/THIRD_PARTY.md`에 기록합니다.
- 허용 라이선스: MIT, Apache-2.0, BSD, ISC, OFL (백엔드 실행·테스트 전용 의존성에 한해 MPL-2.0, EPL-1.0/2.0 허용). 강한 카피레프트(GPL, AGPL)와 비OSI 라이선스는 금지입니다.

### 24. 배포와 캐시
- `index.html`과 `version.json`은 캐시하지 않습니다(`Cache-Control: no-cache`).
- 릴리스할 때마다 `frontend/version.json`과 `CHANGELOG.md`를 함께 갱신합니다.

### 25. 공개 저장소 위생
- 비밀값, 로컬 경로의 사용자 계정명, 개인 메일, 내부 문서(`internal/`)를 커밋하지 않습니다. CI에서 gitleaks로 검사합니다.
- 공개 파일에서 `internal/` 경로를 링크하지 않습니다.
- 커밋에는 DCO sign-off(`git commit -s`)를 넣습니다(`CONTRIBUTING.md`).

### 26. UI 스펙 (`docs/vui-specs/`)
- 신규 업무 화면이나 기존 화면의 구조적 개편은 **`docs/vui-specs/SCR_*.json`을 먼저 작성·검증**한 뒤 백엔드와 프론트엔드에 적용합니다.
- 스펙의 컴포넌트명은 실제 `vfunc` layer2/3 이름만 쓰고, 셀렉터는 `data-action`·`data-ref`·`id`·ARIA 역할만 씁니다(CSS 클래스 금지).
- `npm run check:specs`가 항상 통과해야 합니다.

## 실행 및 검증 방법

```bash
# 1. 백엔드 실행 (JDK 17+, http://127.0.0.1:8080/ 에서 프론트엔드 함께 서빙)
cd backend
./gradlew bootRun

# 2. 프론트엔드 모의 모드 단독 실행 (저장소 루트에서)
python -m http.server 8080
# http://localhost:8080/frontend/

# 3. 테스트 및 검증
cd backend && ./gradlew test bootJar    # 백엔드 단위·계약·보안·SQL 규칙 테스트
npm install                              # 최초 1회 (Playwright)
npx playwright install chromium          # 최초 1회 (CI는 chromium/firefox/webkit 3종)
npm run check:design                     # 규칙 21 디자인·토큰 검사
npm run check:specs                      # 규칙 26 vui-specs 스키마·계약 검사
npm run test:e2e                         # 프론트엔드 모의 서버 E2E (49개)
npm run test:backend                     # 백엔드 전용 E2E (b1)
npm run test:backend:all                 # 프론트엔드 E2E 49개를 실제 백엔드 대상으로 실행
```
