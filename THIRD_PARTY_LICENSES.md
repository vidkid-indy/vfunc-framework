# Third-Party Licenses

`vfunc-framework` itself is licensed under the **Apache License, Version 2.0** ([LICENSE](LICENSE)).

Below is the summary of third-party software bundled in `frontend/vendor/` or linked by `backend/` and dev tooling. Strong copyleft licenses (GPL, AGPL) and non-OSI licenses are not used.

## Frontend Bundled Assets (`frontend/vendor/`)

Each folder under `frontend/vendor/` includes its upstream license file. See [frontend/vendor/README.md](frontend/vendor/README.md) for SHA-384 hashes and upstream URLs.

| Component | Version | License | License File |
|---|---|---|---|
| vfunc.js (layer 1–2) & vfunc-class (layer 3) | 1.4.0 / 0.8.0 | Apache-2.0 | `frontend/vendor/vfunc/LICENSE` |
| sql.js (SQLite WASM, mock server) | 1.13.0 | MIT | `frontend/vendor/sql.js/LICENSE` |
| SunEditor | 2.47.12 | MIT | `frontend/vendor/suneditor/LICENSE.txt` |
| SheetJS (`xlsx`) | 0.20.3 | Apache-2.0 | `frontend/vendor/xlsx/LICENSE` |

## Backend Dependencies (`backend/build.gradle`)

Downloaded by Gradle at build/test time (not vendored into the repository). See [backend/THIRD_PARTY.md](backend/THIRD_PARTY.md).

| Component | Purpose | License |
|---|---|---|
| Spring Boot, Spring Framework, Spring Security | Web server & security | Apache-2.0 |
| MyBatis & MyBatis-Spring-Boot-Starter | SQL mapping | Apache-2.0 |
| Flyway (`flyway-core`, `flyway-mysql`) | Database schema migrations | Apache-2.0 |
| Spring Data Redis & Spring Session Data Redis (Lettuce) | Distributed sessions & rate limiting (`redis` profile) | Apache-2.0 |
| OWASP Java HTML Sanitizer | Server-side HTML allow-list sanitization | Apache-2.0 |
| Jackson, HikariCP, Hibernate Validator | JSON, connection pool, validation | Apache-2.0 |
| MariaDB Connector/J (`mariadb-java-client`) | JDBC driver (MariaDB / MySQL 8) | LGPL-2.1 |
| H2 Database | Embedded DB (`demo` profile & tests) | MPL-2.0 or EPL-1.0 |
| JUnit 5 | Unit & integration tests (test only) | EPL-2.0 |
| Logback, SLF4J | Logging | EPL-1.0 / LGPL-2.1, MIT |

## Development & Test Tooling (`package.json`, `devDependencies`)

| Component | Purpose | License |
|---|---|---|
| Playwright | Browser E2E testing (Chromium, Firefox, WebKit) | Apache-2.0 |
