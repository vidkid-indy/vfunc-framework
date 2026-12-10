# VUI-Specs Index (`docs/vui-specs/`)

전체 화면별 `screen_id` 예약 목록과 스펙 작성 현황입니다.

| Screen ID | Program / Form | 화면명 | Base Template | 접근 역할 | 스펙 상태 | 파일 |
|---|---|---|---|---|---|---|
| `SCR_AUTH_01` | `LoginPage` | 로그인 (회원가입·OTP·비밀번호찾기·약관·라이선스) | `VLoginForm` | `PUBLIC` | `IMPLEMENTED` | [SCR_AUTH_01.json](SCR_AUTH_01.json) |
| `SCR_DASH_01` | `DashboardForm` | 대시보드 | `VDashboardForm` | `R_ADMIN`, `R_USER`, `R_DEV` | `IMPLEMENTED` | [SCR_DASH_01.json](SCR_DASH_01.json) |
| `SCR_ADM_01` | `CodeManageForm` | 공통 코드 관리 | `VSearchGridGridForm` | `R_ADMIN` | `IMPLEMENTED` | [SCR_ADM_01.json](SCR_ADM_01.json) |
| `SCR_ADM_02` | `UserManageForm` | 사용자 관리 | `VSearchGridForm` | `R_ADMIN` | `IMPLEMENTED` | [SCR_ADM_02.json](SCR_ADM_02.json) |
| `SCR_ADM_03` | `RoleManageForm` | 역할 관리 | `VSearchGridForm` | `R_ADMIN` | 예약 | — |
| `SCR_ADM_04` | `RoleMenuMapForm` | 역할별 메뉴 매핑 | `VMultiBodyForm` | `R_ADMIN` | 예약 | — |
| `SCR_ADM_05` | `MenuManageForm` | 메뉴 관리 | `VTreeMasterForm` | `R_ADMIN` | `IMPLEMENTED` | [SCR_ADM_05.json](SCR_ADM_05.json) |
| `SCR_BRD_01` | `NoticeForm` | 공지사항 | `VSearchGridForm` | `R_ADMIN`, `R_USER`, `R_DEV` | 예약 | — |
| `SCR_BRD_02` | `BoardForm` | 자유게시판 | `VSearchGridForm` | `R_ADMIN`, `R_USER`, `R_DEV` | 예약 | — |
| `SCR_BRD_03` | `FaqForm` | FAQ | `VSearchBodyForm` | `R_ADMIN`, `R_USER`, `R_DEV` | 예약 | — |
| `SCR_BRD_04` | `QnaForm` | 질문과 답변 (Q&A) | `VSearchGridForm` | `R_ADMIN`, `R_USER`, `R_DEV` | `IMPLEMENTED` | [SCR_BRD_04.json](SCR_BRD_04.json) |
| `SCR_SYS_01` | `SettingsForm` | 시스템 설정 | `VSearchGridForm` | `R_ADMIN` | 예약 | — |
| `SCR_SYS_02` | `SysMessageForm` | 시스템 문구 (약관·개인정보처리방침) | `VSearchGridForm` | `R_ADMIN` | 예약 | — |
| `SCR_SYS_03` | `DictionaryForm` | 다국어 사전 | `VSearchGridForm` | `R_ADMIN` | 예약 | — |
| `SCR_SYS_04` | `LicenseManageForm` | 오픈소스 라이선스 관리 | `VSearchGridForm` | `R_ADMIN` | 예약 | — |
| `SCR_SYS_05` | `FileManageForm` | 첨부파일 관리 | `VSearchGridForm` | `R_ADMIN` | `IMPLEMENTED` | [SCR_SYS_05.json](SCR_SYS_05.json) |
| `SCR_OPS_01` | `ApiManageForm` | API 목록·이력 관리 | `VSearchGridGridForm` | `R_ADMIN`, `R_DEV` | 예약 | — |
| `SCR_OPS_02` | `BatchManageForm` | 배치 작업·개인정보 감사 로그 | `VSearchGridGridForm` | `R_ADMIN` | 예약 | — |
| `SCR_OPS_03` | `DbMigrationForm` | DB 이전 | `VSingleBodyForm` | `R_ADMIN` | 예약 | — |
| `SCR_OPS_04` | `AccessLogForm` | 접속 로그 | `VSearchGridForm` | `R_ADMIN` | 예약 | — |
| `SCR_OPS_05` | `MenuLogForm` | 메뉴 로그 | `VSearchGridChartForm` | `R_ADMIN` | 예약 | — |

> `예약` 상태의 화면은 해당 화면을 수정·고도화할 때 `SCR_*.json`을 먼저 작성하여 `IMPLEMENTED`로 전환합니다. 신규 업무 화면은 새 모듈 코드(예: `SCR_BIZ_01`)로 추가합니다.
