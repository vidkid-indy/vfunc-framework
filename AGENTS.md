# AGENTS.md — vfunc-framework

Entry point for AI agents other than Claude Code (Codex, Cursor, OpenCode, …). The rules live in **`CLAUDE.md`** (Korean); read it before you start. If an `internal/` folder exists, also read `internal/CLAUDE.md` (maintainer only, not in the public repository).

Claude Code 이외의 AI 에이전트를 위한 진입점입니다. 규칙 정본은 **`CLAUDE.md`**입니다. `internal/` 폴더가 있으면 `internal/CLAUDE.md`(메인테이너 전용, 공개 저장소에 없음)도 읽으세요.

## Summary / 요약

- Conversation, commit messages, and internal docs in Korean; source comments and server/console logs in English.
- Frontend (`frontend/`) is no-build Vanilla JS (ESM) on vendored `vfunc` 1.4.0 + `vfunc-class` 0.8.0 (`frontend/vendor/vfunc/`). Backend (`backend/`) is Java 17 + Gradle + Spring Boot 4 + MyBatis.
- Dynamic HTML only through `vf.html` / `vf.tpl`. Bind events/selectors to `data-action` / `data-ref` / `id`, never to CSS classes.
- CSS uses `var(--vf-*)` tokens only. No raw colors, fonts, or spacing in JavaScript.
- Backend APIs follow default-deny (`Calls.java`), MyBatis `#{}` binding only, HttpOnly cookie sessions, and must stay in sync with `frontend/js/api/routes.js` (`ContractTest`).
- Screen changes follow `docs/vui-specs/SCR_*.json` (`docs/vui-specs/SCHEMA.md`).
- Before a pull request: `backend/gradlew test bootJar`, `npm run check:design`, `npm run check:specs`, `npm run test:e2e`, `npm run test:backend`, `npm run test:backend:all`. Sign off commits (`git commit -s`).

## Where to look / 어디서 찾아볼지

- Onboarding → `START_HERE.md` (when the user says "시작해 볼까?" or asks how to start)
- AI Prompt Kit → `docs/ai-prompts/README.md` (Stage 0 → 1 → 2 → 3 + cheatsheets)
- Rules → `CLAUDE.md`
- UI Specs → `docs/vui-specs/README.md`, `docs/vui-specs/SCHEMA.md`
- Frontend → `frontend/README.md` · Backend → `backend/README.md`
- Contributing → `CONTRIBUTING.md` · Security → `SECURITY.md`
