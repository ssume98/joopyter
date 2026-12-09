# ─────────────────────────────────────────────────────────────
# 백엔드(Spring Boot) 운영 이미지
#  1단계(build): JDK 로 jar 를 만들고, 계층(layer)별로 풀어 둡니다.
#  2단계(run)  : JRE 만 있는 가벼운 이미지에 풀어 둔 계층을 복사합니다.
#                의존성 계층은 거의 안 바뀌어서, 코드만 바꾸면 이미지의 작은 부분만 새로 받습니다.
# 테스트는 GitHub Actions 에서 따로 돌리므로 여기서는 건너뜁니다.
# ─────────────────────────────────────────────────────────────
FROM eclipse-temurin:21-jdk AS build
WORKDIR /workspace

# 의존성 먼저 받아서 캐시 (build.gradle 이 그대로면 이 단계는 재사용됨)
COPY gradlew settings.gradle build.gradle ./
COPY gradle gradle
RUN sh gradlew --no-daemon dependencies > /dev/null

COPY src src
RUN sh gradlew --no-daemon bootJar -x test \
 && java -Djarmode=tools -jar build/libs/*-SNAPSHOT.jar extract --layers --launcher --destination extracted

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# root 가 아닌 사용자로 실행
RUN addgroup -S app && adduser -S -G app app
USER app

COPY --from=build /workspace/extracted/dependencies/ ./
COPY --from=build /workspace/extracted/spring-boot-loader/ ./
COPY --from=build /workspace/extracted/snapshot-dependencies/ ./
COPY --from=build /workspace/extracted/application/ ./

ENV SPRING_PROFILES_ACTIVE=prod \
    # 메모리 1GB 서버(EC2 프리 티어) 기준. MySQL·Nginx 와 함께 쓰므로 힙을 작게 잡습니다.
    JAVA_TOOL_OPTIONS="-Xmx256m -Xss512k -XX:+UseSerialGC -XX:TieredStopAtLevel=1"

EXPOSE 8080
ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
