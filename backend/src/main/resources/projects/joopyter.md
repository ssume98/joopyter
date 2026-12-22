## GitHub 연동 · 저장소 조회가 늦어져도 보이는 코드 링크

React에서 소개 글과 저장소 정보를 따로 요청합니다. 프로젝트 설명과 코드 링크를 먼저 보여 주고 GitHub에서 응답이 오면 ‘코드와 테스트’에 저장소의 마지막 업데이트 날짜를 덧붙입니다. 조회에 실패해도 링크는 그대로 열립니다.

## 캐시 테스트 · GitHub 응답이 없을 때

Spring Boot에서 조회 결과를 30분간 보관합니다. 테스트에서는 시간을 바꿔 가며 30분 안에 다시 조회하면 GitHub에 요청을 보내지 않는지 확인했습니다. 30분이 지난 뒤 GitHub가 응답하지 않을 때는 마지막으로 받아 둔 목록을 돌려주는지 검사했습니다.

[저장소 조회 코드](https://github.com/ssume98/joopyter/blob/main/backend/src/main/java/shop/joopyter/blog/github/GitHubService.java) · [캐시와 장애 대응 테스트](https://github.com/ssume98/joopyter/blob/main/backend/src/test/java/shop/joopyter/blog/github/GitHubServiceTest.java)

## 글 관리 · 화면 코드와 소개 글 분리

소개와 경력은 YAML에 적고 프로젝트별 설명은 마크다운 파일로 관리합니다. 소개 글만 고칠 때는 React 코드를 열 필요가 없습니다. 서버가 시작될 때 각 글을 한 번씩 HTML로 바꿔 둡니다.

Nginx가 화면 파일을 제공하고 API 요청을 Spring Boot로 넘깁니다. MySQL도 함께 실행하지만 공개 글은 서버에 포함한 파일에서 읽습니다.

[프로젝트 글을 불러오는 코드](https://github.com/ssume98/joopyter/blob/main/backend/src/main/java/shop/joopyter/blog/project/ProjectDetailService.java)

## 배포 오류 · 서버가 계속 재시작된 이유

첫 배포 때 MySQL은 상태 검사를 통과했는데 백엔드가 계속 재시작됐습니다. 초기화 중에 로컬 소켓으로는 연결할 수 있었지만 백엔드가 쓰는 TCP로는 아직 접속할 수 없었습니다. 상태 검사도 **TCP로 접속**하도록 바꿨습니다. 이제 MySQL이 연결을 받을 때 백엔드가 시작됩니다.

배포 중에 AWS 권한 오류도 났습니다. CloudTrail 기록을 보니 GitHub가 보낸 인증 정보에는 저장소 ID가 포함돼 있었습니다. AWS가 권한을 부여할 때 확인하는 조건을 이 형식에 맞게 고쳤습니다.

지금은 GitHub Actions가 화면과 서버 중 바뀐 쪽을 검사하고 Docker 이미지를 만듭니다. AWS Systems Manager로 EC2에 배포 명령을 보내면 Docker Compose가 새 이미지를 받아 실행합니다.

[배포 설정](https://github.com/ssume98/joopyter/blob/main/.github/workflows/deploy.yml) · [실제 배포 기록](https://github.com/ssume98/joopyter/actions/workflows/deploy.yml)
