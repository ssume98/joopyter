## GitHub가 느려도 소개 글은 먼저 보여 줍니다

사이트에 들어온 분이 저장소 목록을 기다리느라 프로젝트 설명까지 늦게 읽게 하고 싶지 않았습니다. React에서 소개와 저장소 정보를 따로 요청하고, 조회가 끝난 뒤 ‘코드와 테스트’에 저장소의 마지막 업데이트 날짜를 표시합니다. GitHub에 연결되지 않아도 코드와 테스트 링크는 그대로 쓸 수 있습니다.

Spring Boot에서는 조회 결과를 30분간 보관합니다. 30분이 지난 뒤 다시 요청했을 때 GitHub가 응답하지 않으면 마지막으로 받아 둔 목록을 돌려줍니다. 테스트에서는 시간을 바꿔 가며 캐시가 유효할 때 외부 요청을 생략하는지, 만료 후 조회가 실패하면 이전 목록을 돌려주는지 확인했습니다.

[저장소 조회 코드](https://github.com/ssume98/joopyter/blob/main/backend/src/main/java/shop/joopyter/blog/github/GitHubService.java) · [캐시와 장애 대응 테스트](https://github.com/ssume98/joopyter/blob/main/backend/src/test/java/shop/joopyter/blog/github/GitHubServiceTest.java)

## 글을 고칠 때 화면 코드를 건드리지 않도록

소개와 경력, 프로젝트 목록은 YAML에 적고 상세 글은 프로젝트별 마크다운 파일로 관리합니다. 서버가 시작할 때 글을 HTML로 한 번만 변환합니다. Nginx가 화면 파일을 제공하고 API 요청은 Spring Boot로 넘깁니다.

[프로젝트 글을 불러오는 코드](https://github.com/ssume98/joopyter/blob/main/backend/src/main/java/shop/joopyter/blog/project/ProjectDetailService.java)

## 배포하면서 겪은 두 가지 문제

처음 서버를 띄웠을 때 백엔드가 재시작을 반복했습니다. MySQL이 초기화 도중에도 소켓 연결을 받아 상태 검사에 통과하고 있었습니다. 실제로 TCP 연결이 될 때까지 기다린 뒤 백엔드를 시작하도록 바꿨습니다.

배포 중에 AWS 권한 오류도 났습니다. CloudTrail 기록을 보니 GitHub가 보낸 인증 정보에는 저장소 ID가 포함돼 있었습니다. AWS가 권한을 부여할 때 확인하는 조건을 이 형식에 맞게 고쳤습니다.

지금은 GitHub Actions가 화면과 서버 중 바뀐 쪽을 검사하고 Docker 이미지를 만듭니다. AWS Systems Manager로 EC2에 배포 명령을 보내면 Docker Compose가 새 이미지를 받아 실행합니다.

[배포 설정](https://github.com/ssume98/joopyter/blob/main/.github/workflows/deploy.yml) · [실제 배포 기록](https://github.com/ssume98/joopyter/actions/workflows/deploy.yml)
