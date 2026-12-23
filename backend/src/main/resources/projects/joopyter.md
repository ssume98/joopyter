## 운영 구조 · 화면과 소개 글을 따로 관리합니다

React와 TypeScript로 화면을 만들고 Java 21과 Spring Boot 4로 API를 개발했습니다. EC2에서 Nginx가 화면 파일을 제공하고 API 요청은 Spring Boot로 넘깁니다.

소개와 경력은 YAML에, 프로젝트 글은 마크다운에 적습니다. 글만 바꿀 때는 React 코드를 건드릴 필요가 없습니다. 서버가 시작될 때 마크다운을 HTML로 변환합니다. MySQL도 함께 실행하지만 공개 글은 서버에 포함한 파일에서 읽습니다.

## 첫 배포 · MySQL은 정상인데 서버가 계속 재시작됐습니다

첫 배포 때 MySQL은 상태 검사를 통과했는데 백엔드는 DB에 연결하지 못했습니다. MySQL이 초기화되는 동안 내부 소켓으로는 접속할 수 있어도 백엔드가 쓰는 TCP 연결은 아직 받을 수 없었습니다.

상태 검사도 **백엔드와 같은 방식으로 TCP 연결을 확인**하도록 바꿨습니다. 이제 MySQL이 연결을 받을 준비를 마치면 백엔드가 시작됩니다.

## 자동 배포 · 수정한 부분만 EC2에 반영합니다

배포 권한 오류가 났을 때는 AWS CloudTrail에서 GitHub가 보낸 인증 정보를 확인했습니다. 저장소 ID가 포함된 형식에 맞춰 AWS가 권한을 부여하는 조건을 고쳤습니다.

지금은 GitHub Actions가 변경된 쪽을 검사해 Docker 이미지를 만듭니다. AWS Systems Manager로 EC2에 배포 명령을 보내면 Docker Compose가 새 이미지를 받아 실행합니다.

[GitHub Actions 배포 기록](https://github.com/ssume98/joopyter/actions/workflows/deploy.yml)
