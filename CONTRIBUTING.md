# Contributing

Thank you for your interest in contributing to `vfunc.product.simple`.

## Rules

- Read `CLAUDE.md` (or `AGENTS.md`) before making changes.
- Sign off every commit with the Developer Certificate of Origin (`git commit -s`).
- Do not commit secrets, personal paths, or internal documents (`internal/`).
- Keep `frontend/js/api/routes.js` and `backend/src/main/java/vfunc/simplebackend/api/Calls.java` in sync.
- Run all checks before opening a pull request:
  - `cd backend && ./gradlew test bootJar`
  - `npm run check:design`
  - `npm run check:specs`
  - `npm run test:e2e`
  - `npm run test:backend`
  - `npm run test:backend:all`
