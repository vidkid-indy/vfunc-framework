# Backend Cheatsheet (`vfunc.framework` — Spring Boot 4 + MyBatis + Flyway)

백엔드 신규 도메인(`backend/src/main/java/vfunc/framework/<domain>/`) 구현 시 참조하는 실전 요약입니다.

## 1. 보안 & 호출표 기본 거부 (`Calls.java`)

- 모든 `/api/**` 엔드포인트는 [Calls.java](../../backend/src/main/java/vfunc/framework/api/Calls.java)에 등록되어 있어야 합니다. 미등록 경로는 컨트롤러가 있어도 `ApiGuardFilter`에서 `404`로 차단됩니다.
- 접근 권한 레벨: `Access.PUBLIC`, `Access.USER`, `Access.ADMIN_OR_DEV`, `Access.ADMIN`.
- 컨트롤러에서도 `sessions.require()` 또는 `sessions.requireRole(SecurityConfig.ADMIN)`으로 이중 확인합니다.
- **계약 테스트 동기화**: `Calls.java`에 호출을 추가하면 `frontend/js/api/routes.js`, `ContractTest.java`(전체 개수 + 권한별 개수), `PermissionMatrixTest.java`(전체 개수)를 함께 갱신합니다.
- **CSRF 보호**: 모든 `POST` 요청은 `X-Requested-With: vfunc` + `application/json` + 동일 출처 `Origin`을 요구합니다(멀티파트 파일 업로드 `/api/files/upload`만 예외적으로 `multipart/form-data` 허용, `X-Requested-With`·`Origin`·`8MB` 제한은 동일 유지).

## 2. 예외 및 응답 형식

- 오류는 `throw new ApiException(status, "ERROR_CODE", "English message.");`로 던집니다 (`ApiExceptionAdvice`가 `{ "error": { "code", "message" } }`로 변환).
- **응답 키 규칙**: 프론트엔드와 목업(`sql.js`)은 DB 컬럼명 그대로 **`snake_case`**(`file_id`, `user_name`, `created_at`)를 읽습니다.
  - MyBatis `Map<String, Object>` 결과를 그대로 쓰거나 `LinkedHashMap`으로 반환할 때 키를 `snake_case`로 통일하세요.
  - 날짜/시각은 `Dates.plain(rows)` 또는 `yyyy-MM-dd HH:mm:ss` 문자열로 포맷해 H2와 MariaDB/MySQL 응답을 동일하게 맞춥니다.

## 3. MyBatis & Flyway 규칙

- **SQL 바인딩(규칙 20)**: 모든 파라미터는 **`#{...}`**만 사용합니다. `${...}`는 `SqlRulesTest`에서 즉시 실패합니다.
- **스키마 변경**: `backend/src/main/resources/db/migration/V{n}__<name>.sql`로 새 마이그레이션 파일을 추가합니다(기존 `V1`, `V2` 파일은 수정 금지).
- H2(MySQL 모드)와 MariaDB 11 / MySQL 8 양쪽에서 동작하는 표준 SQL만 사용합니다(`AUTO_INCREMENT`, `DATETIME`, `TINYINT`, `MEDIUMTEXT`).
- 기본 시드 데이터(메뉴·권한·사전)는 `data-base.sql`에 추가하고, 데모 데이터는 `data-demo.sql`에 둡니다.

## 4. 공통 인프라 활용

- **파일 첨부**: 직접 디스크에 쓰지 말고 `vfunc.framework.files.FileStorage` / `FileService`를 재사용합니다.
- **클러스터링 (`redis` 프로파일)**:
  - 세션에 저장하는 객체는 반드시 `Serializable` + `serialVersionUID`를 구현합니다 (`SessionUser` 참고).
  - 상태(세션, Rate Limit)를 프로세스 메모리에 직접 저장하지 말고 `UserSessions` / `RateLimiter` 인터페이스를 주입받아 사용합니다.
- **설정·환경변수**: 모든 커스텀 설정은 `vfunc.*` (`AppProperties`, 환경변수 `VFUNC_*`)에 정의하며, `demo` 외 프로파일에서 비밀값(`VFUNC_SECRET` 32자 이상) 누락 시 기동이 차단됩니다.
