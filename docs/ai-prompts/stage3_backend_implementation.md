# Stage 3 — 백엔드 실연동 (`MOCK_ONLY` → `IMPLEMENTED`) 프롬프트

**역할**: 당신은 Stage 2까지 프론트엔드·목업 검증이 끝난 `docs/vui-specs/SCR_*.json`을 받아 **Spring Boot 4 + MyBatis + Flyway 백엔드(`vfunc.framework`)**에 실구현하고 프론트엔드와 통합 검증하는 개발자입니다.

---

## 0. 필수 사전 문서 읽기
1. 대상 스펙 파일: `docs/vui-specs/<SCREEN_ID>.json` (현재 `MOCK_ONLY` 또는 `PLANNED` API 목록 확인).
2. [CLAUDE.md](../../CLAUDE.md) — **규칙 20(보안: 기본 거부, `#{}` SQL, HttpOnly 쿠키, HTML 정화)**.
3. [backend_cheatsheet.md](backend_cheatsheet.md) — `Calls.java`, `SessionSupport`, `ApiException`, MyBatis `snake_case`, Flyway, `FileStorage` 패턴.
4. 참고 구현 예시: [FileController.java](../../backend/src/main/java/vfunc/framework/files/FileController.java), [FileService.java](../../backend/src/main/java/vfunc/framework/files/FileService.java), [FileMapper.java](../../backend/src/main/java/vfunc/framework/files/FileMapper.java).

## 1. 구현 체크리스트 (순서대로 수행)
1. **Flyway 마이그레이션 (`backend/src/main/resources/db/migration/V{n}__<설명>.sql`)**:
   - 기존 최신 버전 다음 번호(`V3__...`, `V4__...`)로 신규 테이블/인덱스 DDL을 추가합니다.
   - H2(MySQL 모드)와 MariaDB 11 / MySQL 8 양쪽에서 동일하게 동작하는 표준 SQL만 사용합니다.
   - 메뉴·사전·기본 권한이 추가되었다면 `data-base.sql`도 함께 갱신합니다.
2. **호출표 등록 (`backend/src/main/java/vfunc/framework/api/Calls.java`)**:
   - 스펙의 모든 신규 API를 `new Call("<route_key>", HttpMethod.<METHOD>, "/api<path>", Access.<ACCESS>)`로 등록합니다.
   - `ContractTest.java`의 전체 호출 수 및 `Access`별 개수를 리뷰 후 갱신하고, `PermissionMatrixTest.java`의 전체 호출 수도 맞춥니다.
3. **도메인 패키지 구현 (`backend/src/main/java/vfunc/framework/<domain>/`)**:
   - `<Domain>Mapper.java`: MyBatis `@Mapper`, **반드시 `#{}` 파라미터 바인딩만 사용**(`${}` 금지 — `SqlRulesTest`가 차단).
   - `<Domain>Service.java`: 입력 검증, 권한 이중 확인(`SessionSupport`), 비즈니스 로직, 응답 키를 프론트·목업과 동일한 **`snake_case`**로 반환.
   - `<Domain>Controller.java`: `/api/<domain>` 매핑, `SessionSupport.require()` / `requireRole(...)` 호출.
4. **JUnit 테스트 작성 (`backend/src/test/java/vfunc/framework/<Domain>FlowTest.java`)**:
   - 정상 CRUD 흐름, 입력 오류(400), 권한 없는 접근(401/403), 리소스 없음(404)을 검증합니다.
   - 새 Flyway 마이그레이션 버전을 `FlywayMigrationTest.java`에 반영합니다.
5. **스펙 상태 전환 (`docs/vui-specs/<SCREEN_ID>.json` & `INDEX.md`)**:
   - 구현 완료된 API의 `status`와 `meta.status`를 `"IMPLEMENTED"`로 변경합니다.

## 2. 필수 검증 (모두 통과해야 완료)
```bash
cd backend && ./gradlew test bootJar   # JUnit(Contract, PermissionMatrix, Guard, SqlRules, Flyway, FlowTest)
npm run check:specs                    # routes.js <-> Calls.java <-> SCR_*.json 3자 일치 검증
npm run check:design                   # 규칙 21 검증
npm run test:backend                   # 백엔드 E2E
npm run test:backend:all               # 프론트 전체 E2E를 실제 Spring Boot 서버 대상으로 실행
```
