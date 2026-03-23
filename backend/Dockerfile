FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /app
COPY . .
RUN chmod +x gradlew 2>/dev/null || true
RUN ./gradlew bootJar --no-daemon || (apk add --no-cache curl && curl -sL https://services.gradle.org/distributions/gradle-8.12.1-bin.zip -o gradle.zip && unzip -q gradle.zip && ./gradle-8.12.1/bin/gradle bootJar --no-daemon)

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /app/build/libs/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
