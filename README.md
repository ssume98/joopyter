# [Joopyter](https://joopyter.shop)

팀 프로젝트에서 제가 맡은 일과 문제를 해결한 과정을 한곳에 모으고 싶어 만든 포트폴리오 사이트입니다. React와 TypeScript로 화면을 만들고 Java 21과 Spring Boot 4로 API를 개발했습니다. AWS EC2에서 직접 운영합니다.

[돈워리](https://joopyter.shop/projects/donworry) · [스윗한 케이크샵](https://joopyter.shop/projects/cakeshop) · [같이갈래?](https://joopyter.shop/projects/gatchigallae) · [Joopyter](https://joopyter.shop/projects/joopyter)

## 화면과 API

![Joopyter 배포 구조](frontend/public/images/projects/joopyter.svg)

Nginx가 React 화면을 제공하고 `/api` 요청을 Spring Boot로 전달합니다. 소개와 프로젝트 글은 저장소 안의 파일에서 읽습니다. MySQL도 함께 실행하지만 공개 글은 DB에 저장하지 않습니다.

| 요청 | 동작 |
| --- | --- |
| `GET /api/profile` | [소개와 프로젝트 목록](backend/src/main/resources/profile.yml)을 읽습니다. |
| `GET /api/projects/{slug}` | [프로젝트별 마크다운](backend/src/main/resources/projects)을 서버 시작 시 HTML로 변환해 제공합니다. 등록되지 않은 주소에는 404를 반환합니다. |
| `GET /api/github/repos` | 지정한 공개 저장소의 정보를 조회합니다. 목록을 지정하지 않으면 최근 작업한 개인 저장소를 조회합니다. |

메인과 프로젝트 상세 화면의 GitHub 버튼은 프로젝트에 등록한 주소로 바로 연결됩니다. 현재 화면에서는 `/api/github/repos`를 호출하지 않습니다. 이 API는 조회 결과를 30분간 보관하고 캐시가 만료된 뒤 GitHub 요청에 실패하면 마지막으로 받아 둔 결과를 반환합니다.

[저장소 조회 테스트](backend/src/test/java/shop/joopyter/blog/github/GitHubServiceTest.java) · [프로젝트 상세 테스트](backend/src/test/java/shop/joopyter/blog/project/ProjectControllerTest.java)

## 로컬 실행

JDK 21, Node.js 24, Docker Desktop을 준비합니다. 저장소 루트에서 두 터미널을 열어 각각 실행합니다. Windows에서는 `./gradlew` 대신 `.\gradlew.bat`을 사용합니다.

```bash
cd backend
./gradlew bootRun
```

기본 로컬 설정에서는 Spring Boot가 Docker Compose로 MySQL을 시작합니다.

```bash
cd frontend
npm ci
npm run dev
```

[로컬 화면](http://localhost:5173)에서 확인합니다. 개발 중에는 Vite가 API 요청을 8080 포트로 전달합니다.

## 첫 배포에서 해결한 문제

MySQL 상태 검사는 통과했는데 Spring Boot가 DB에 연결하지 못해 계속 재시작됐습니다. 초기화 중에도 내부 소켓 연결은 가능했기 때문입니다. [Docker Compose 설정](deploy/compose.prod.yml)에서 MySQL이 TCP 연결을 받을 수 있는지 확인한 뒤 백엔드를 시작하도록 바꿨습니다.

## 테스트와 배포

저장소 루트에서 실행합니다. 백엔드 테스트는 메모리 DB인 H2를 사용합니다.

```bash
(cd backend && ./gradlew test)
(cd frontend && npm ci && npm run lint && npm run build)
```

[GitHub Actions](.github/workflows/deploy.yml)에서 변경된 쪽을 검사하고 Docker 이미지를 만들어 GHCR에 올립니다. AWS Systems Manager로 EC2에 명령을 보내면 Docker Compose가 새 이미지를 받아 실행합니다.

[배포 기록](https://github.com/ssume98/joopyter/actions/workflows/deploy.yml) · [서버 설정](deploy/README.md)
