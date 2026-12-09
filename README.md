# joopyter.shop

Java · Spring · React 풀스택 개발자의 포트폴리오 사이트입니다.
화면(React)과 API(Spring Boot)를 나누어 개발하고, 한 저장소에서 함께 관리합니다.

## 구조

```
joopyter/
├── backend/    Spring Boot 4 · Java 21 · Gradle  (REST API)
└── frontend/   React 19 · TypeScript · Vite       (화면)
```

| API | 설명 |
|---|---|
| `GET /api/profile` | 소개 · 기술 스택 · 프로젝트 (`backend/src/main/resources/profile.yml`) |
| `GET /api/github/repos` | 최근 GitHub 저장소 (GitHub REST API, 30분 캐시, 장애 시 마지막 결과 반환) |

- 개발: Vite 개발 서버가 `/api` 요청을 Spring(8080)으로 프록시합니다.
- 운영(예정): 같은 도메인에서 Nginx가 정적 파일과 `/api` 를 나눠 전달합니다. (CORS 불필요)

## 로컬 실행

필요한 것: JDK 21, Node.js (LTS), Docker Desktop

**1. 백엔드** — MySQL 컨테이너가 자동으로 함께 실행됩니다.

```bash
cd backend
./gradlew bootRun      # Windows: gradlew.bat bootRun
```

**2. 프론트엔드**

```bash
cd frontend
npm install            # 처음 한 번
npm run dev
```

브라우저에서 http://localhost:5173 을 엽니다.

## 테스트

```bash
cd backend && ./gradlew test
cd frontend && npm run lint && npm run build
```

## 배포

AWS EC2 + Docker Compose + Nginx(HTTPS), GitHub Actions 로 main 에 push 하면 자동 배포됩니다.
자세한 설정 순서는 [deploy/README.md](deploy/README.md) 참고.
