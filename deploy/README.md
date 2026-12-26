# 배포 안내 (AWS EC2 + 가비아 도메인)

## 구성

```
사용자 ──https──▶ EC2 (Ubuntu, Docker)
                   ├─ web      Nginx: React 화면 + /api 는 backend 로 전달, HTTPS
                   ├─ backend  Spring Boot (외부 포트 없음)
                   ├─ mysql    MySQL 8.4  (외부 포트 없음)
                   └─ certbot  HTTPS 인증서 자동 갱신

GitHub main 에 push
  → GitHub Actions: 테스트 → Docker 이미지 빌드 → ghcr.io 에 업로드
  → AWS SSM 으로 EC2 에 명령을 보내 새 이미지로 교체 (SSH 포트 없음)
```

| 파일 | 역할 |
|---|---|
| `backend/Dockerfile` | Spring Boot 이미지 |
| `frontend/Dockerfile`, `frontend/nginx/` | React 빌드 + Nginx 이미지 |
| `deploy/ec2.yml` | **CloudFormation**: VPC, 보안 그룹(80/443만), EC2, 고정 IP, 배포용 IAM 역할 |
| `deploy/compose.prod.yml` | 서버에서 컨테이너 4개를 띄우는 설정 |
| `deploy/.env.prod.example` | 서버 비밀 값 형식 (서버에서는 자동 생성) |
| `.github/workflows/deploy.yml` | 자동 빌드·배포 |

---

## 처음 한 번만 하는 설정

### 1. 서버 만들기 (CloudFormation)

```powershell
aws cloudformation deploy --template-file deploy/ec2.yml --stack-name joopyter --capabilities CAPABILITY_IAM --profile joopyter --region ap-northeast-2
```

```powershell
aws cloudformation describe-stacks --stack-name joopyter --query "Stacks[0].Outputs" --output table --profile joopyter --region ap-northeast-2
```

스택이 만드는 것:
- VPC와 공개 서브넷 (이 계정엔 기본 VPC가 없음)
- EC2 **t3.micro** (Ubuntu 24.04, 20GB 암호화 디스크, CPU 크레딧 `standard` 로 초과 요금 없음, IMDSv2)
- 처음 부팅할 때 자동으로: Docker 설치, 스왑 2GB, `/home/ubuntu/joopyter/.env` 에 **무작위 DB 비밀번호** 생성
- 보안 그룹: **80, 443만** 열림. 22(SSH)는 닫혀 있음
- 고정 IP (Elastic IP)
- GitHub Actions 용 IAM 역할: 이 저장소 main 브랜치에서만, 이 서버에 명령 보내기만 가능 (AWS 키 저장 없음)

출력값 `PublicIp`, `InstanceId`, `DeployRoleArn` 을 아래 단계에서 씁니다.

> 비용: t3.micro 와 공인 IPv4(시간당 과금)는 크레딧에서 차감됩니다. **예산 알림(Budgets)** 을 걸어 두세요.

**서버 접속**: SSH 대신 AWS 콘솔 → EC2 → 인스턴스 선택 → **연결 → Session Manager** → 연결
(브라우저 안에서 터미널이 열림. 처음엔 `sudo -iu ubuntu` 로 ubuntu 사용자로 바꾸기)

### 2. GitHub 설정

1. 저장소 **Settings → Secrets and variables → Actions → Variables**
   | 이름 | 값 |
   |---|---|
   | `AWS_DEPLOY_ROLE_ARN` | 출력값 `DeployRoleArn` |
   | `EC2_INSTANCE_ID` | 출력값 `InstanceId` |
   | `DEPLOY_ENABLED` | `true` (없으면 이미지 빌드까지만 하고 서버 배포는 건너뜀) |
2. GitHub 프로필 → **Packages** 에서 `joopyter-backend`, `joopyter-web` 각각
   **Package settings → Change visibility → Public** (서버가 로그인 없이 이미지를 받을 수 있게)

### 3. 가비아 DNS

My가비아 → 도메인 → joopyter.shop → **DNS 관리**

| 타입 | 호스트 | 값 |
|---|---|---|
| A | `@` | 출력값 `PublicIp` |
| A | `www` | 출력값 `PublicIp` |

반영까지 몇 분 ~ 몇 시간. 확인: `nslookup joopyter.shop`

### 4. 첫 배포와 HTTPS

1. GitHub → Actions → **Build & Deploy** → Run workflow
   - 이 시점엔 인증서가 없어서 사이트가 **http://joopyter.shop** 으로만 열립니다.
2. Session Manager 로 서버에 접속해서 인증서 발급 (한 번만):
   ```bash
   sudo -iu ubuntu
   cd ~/joopyter
   docker compose run --rm --entrypoint certbot certbot certonly --webroot -w /var/www/certbot \
     -d joopyter.shop -d www.joopyter.shop --email <내 이메일> --agree-tos --no-eff-email
   docker compose restart web
   ```
3. **https://joopyter.shop** 확인. 이후 갱신은 certbot 컨테이너가 자동으로 합니다.

`https://joopyter.shop/quantpilot/api/v1/` 은 같은 서버에서 도는 QuantPilot 조회 API(`172.17.0.1:8600`)로 넘깁니다.
조회(GET)만 되고 토큰이 필요하며, IP마다 평균 초당 2회로 제한합니다. 설정은 `frontend/nginx/https.conf`에 있습니다.

---

## 평소에는

main 에 push 하면 끝. 바뀐 폴더(backend / frontend)만 다시 빌드해서 교체합니다.

서버(Session Manager, `sudo -iu ubuntu` 후)에서 상태 보기:

```bash
cd ~/joopyter
docker compose ps
docker compose logs -f backend      # 백엔드 로그
docker stats --no-stream            # 메모리 사용량
```

## 로컬에서 운영 구성 그대로 띄워 보기

```powershell
docker build -t joopyter-backend:local backend
docker build -t joopyter-web:local frontend
```
`deploy/compose.prod.yml` 의 이미지 이름을 위 태그로, web 포트를 `8088:80` 으로 바꾼 override 파일과
테스트용 `.env` 를 만들어 `docker compose -f deploy/compose.prod.yml -f override.yml up -d web backend mysql`
로 띄우면 http://localhost:8088 에서 확인할 수 있습니다.
