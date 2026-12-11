# SPDX-License-Identifier: Apache-2.0
# Multi-stage build for vfunc-framework (backend bootJar + servable frontend assets).

FROM eclipse-temurin:17-jdk AS build
WORKDIR /src/backend
COPY backend/gradlew backend/settings.gradle backend/build.gradle ./
COPY backend/gradle ./gradle
RUN chmod +x gradlew && ./gradlew dependencies --no-daemon --console=plain || true
COPY backend/src ./src
RUN ./gradlew bootJar -x test --no-daemon --console=plain \
    && cp build/libs/*-SNAPSHOT.jar /src/app.jar 2>/dev/null || cp $(ls build/libs/*.jar | grep -v -- '-plain.jar' | head -n 1) /src/app.jar

FROM eclipse-temurin:17-jre
RUN groupadd --system app && useradd --system --gid app app \
    && mkdir -p /data/uploads && chown -R app:app /data/uploads
WORKDIR /app

COPY --from=build /src/app.jar /app/app.jar
# Copy only the static assets that StaticFilesConfig and SecurityConfig serve.
COPY frontend/index.html frontend/version.json /app/frontend/
COPY frontend/css /app/frontend/css
COPY frontend/js /app/frontend/js
COPY frontend/locales /app/frontend/locales
COPY frontend/vendor /app/frontend/vendor

ENV VFUNC_STATIC_ROOT=/app
ENV VFUNC_STORAGE_DIR=/data/uploads
ENV SERVER_PORT=8080

USER app
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8080/api/config/public || exit 1

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
