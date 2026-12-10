# Security Policy

## Reporting a Vulnerability

Please do not open a public issue for security vulnerabilities. Report them privately to the repository maintainers with reproduction steps and impact details.

## Security Design

- Default-deny API access (`backend/src/main/java/vfunc/simplebackend/api/Calls.java`).
- HttpOnly, SameSite=Strict session cookies (no auth tokens in `localStorage`).
- CSRF protection via custom header, JSON content type, and same-origin checks (`ApiGuardFilter`).
- Strict CSP without `'unsafe-inline'` in `script-src`.
- Parameterized MyBatis SQL (`#{}` only, enforced by `SqlRulesTest`).
- Server-side and client-side allow-list HTML sanitization.
