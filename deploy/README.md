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
  → EC2 에 접속해서 새 이미지로 교체
```

| 파일 | 역할 |
|---|---|
| `backend/Dockerfile` | Spring Boot 이미지 |
| `frontend/Dockerfile`, `frontend/nginx/` | React 빌드 + Nginx 이미지 |
| `deploy/compose.prod.yml` | 서버에서 컨테이너 4개를 띄우는 설정 |
| `deploy/.env.prod.example` | 서버 비밀 값 예시 |
| `.github/workflows/deploy.yml` | 자동 빌드·배포 |

---

## 처음 한 번만 하는 설정

### 1. EC2 만들기 (AWS 콘솔)

- 리전: **아시아 태평양(서울) ap-northeast-2**
- AMI: **Ubuntu Server 24.04 LTS (x86_64)**
- 인스턴스 유형: 프리 티어 표시가 있는 것 (**t3.micro** 또는 t2.micro)
- 키 페어: 새로 만들기 → **ED25519**, `.pem` 다운로드 (잃어버리면 다시 받을 수 없음)
- 보안 그룹 인바운드:
  | 포트 | 소스 | 용도 |
  |---|---|---|
  | 22 (SSH) | 0.0.0.0/0 | 접속·자동 배포 (비밀번호 로그인은 꺼져 있고 키로만 접속 가능) |
  | 80 (HTTP) | 0.0.0.0/0 | 인증서 발급, https 로 넘기기 |
  | 443 (HTTPS) | 0.0.0.0/0 | 사이트 |
- 스토리지: 20GB gp3
- 만든 뒤 **탄력적 IP(Elastic IP)** 를 할당해서 인스턴스에 연결 (재시작해도 IP 가 바뀌지 않게)

> 비용: 계정 종류(프리 티어 / 크레딧 플랜)에 따라 무료 범위가 다릅니다. 공인 IPv4 는 사용 시간만큼 요금이 붙을 수 있으니
> **결제 대시보드에서 예산 알림(Budgets)** 을 꼭 걸어 두세요.

### 2. 서버 준비 (SSH 접속 후)

```bash
ssh -i joopyter-key.pem ubuntu@<탄력적 IP>
```

```bash
# Docker 설치
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu
# 메모리 1GB 를 보완하는 스왑 2GB
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
# 배포 폴더와 비밀 값 파일
mkdir -p ~/joopyter && cd ~/joopyter
nano .env          # deploy/.env.prod.example 내용을 붙여넣고 비밀번호 바꾸기
chmod 600 .env
exit               # 다시 접속해야 docker 그룹이 적용됨
```

비밀번호 만들기: `openssl rand -base64 24`

### 3. GitHub 설정

1. **배포용 SSH 키**: GitHub Actions 가 서버에 접속할 때 쓰는 키
   - 로컬 PowerShell: `ssh-keygen -t ed25519 -f joopyter-deploy -N '""' -C "github-actions"`
   - `joopyter-deploy.pub` 내용을 서버의 `~/.ssh/authorized_keys` 끝에 한 줄 추가
2. 저장소 **Settings → Secrets and variables → Actions**
   - Secrets: `EC2_HOST`(탄력적 IP), `EC2_USER`(`ubuntu`), `EC2_SSH_KEY`(`joopyter-deploy` 파일 내용 전체)
   - Variables: `DEPLOY_ENABLED` = `true` (이 값이 없으면 이미지 빌드까지만 하고 서버 배포는 건너뜀)
3. 첫 빌드가 끝나면 GitHub 프로필 → **Packages** 에서 `joopyter-backend`, `joopyter-web` 각각
   **Package settings → Change visibility → Public** (서버가 로그인 없이 이미지를 받을 수 있게)

### 4. 가비아 DNS

My가비아 → 도메인 → joopyter.shop → **DNS 관리**

| 타입 | 호스트 | 값 |
|---|---|---|
| A | `@` | 탄력적 IP |
| A | `www` | 탄력적 IP |

반영까지 몇 분 ~ 몇 시간. 확인: `nslookup joopyter.shop`

### 5. 첫 배포와 HTTPS

1. GitHub → Actions → **Build & Deploy** → Run workflow
   - 이 시점엔 인증서가 없어서 사이트가 **http://joopyter.shop** 으로만 열립니다.
2. 서버에서 인증서 발급 (한 번만):
   ```bash
   cd ~/joopyter
   docker compose run --rm --entrypoint certbot certbot certonly --webroot -w /var/www/certbot \
     -d joopyter.shop -d www.joopyter.shop --email <내 이메일> --agree-tos --no-eff-email
   docker compose restart web
   ```
3. **https://joopyter.shop** 확인. 이후 갱신은 certbot 컨테이너가 자동으로 합니다.

---

## 평소에는

main 에 push 하면 끝. 바뀐 폴더(backend / frontend)만 다시 빌드해서 교체합니다.

서버에서 상태 보기:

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
