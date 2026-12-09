# http.conf / https.conf 가 함께 쓰는 사이트 설정

root /usr/share/nginx/html;
index index.html;

# 보안 헤더
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;

# API → 백엔드 컨테이너 (compose 서비스 이름 backend)
location /api/ {
    proxy_pass http://backend:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_connect_timeout 5s;
    proxy_read_timeout 15s;
}

# 주의: location 안에서 add_header 를 쓰면 위의 보안 헤더가 사라지므로(nginx 규칙),
#       캐시는 expires 로만 설정합니다.

# 빌드 파일(이름에 해시가 붙음)은 오래 캐시
location /assets/ {
    expires 1y;
    try_files $uri =404;
}

# 사진 등은 하루 캐시 (같은 이름으로 바꿔 올려도 다음 날엔 반영)
location /images/ {
    expires 1d;
    try_files $uri =404;
}

# 그 밖의 주소는 React 앱(index.html)이 처리. index.html 은 항상 새로 받게 함
location / {
    try_files $uri $uri/ /index.html;
    expires -1;
}

gzip on;
gzip_types text/css application/javascript application/json image/svg+xml;
