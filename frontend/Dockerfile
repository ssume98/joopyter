# ─────────────────────────────────────────────────────────────
# 웹 서버 이미지: React 빌드 결과 + Nginx
#  - 화면 파일(html/js/css)을 직접 내려주고
#  - /api 요청은 백엔드(Spring Boot) 컨테이너로 넘깁니다.
#  - HTTPS 인증서가 있으면 443 으로, 없으면(첫 배포) 80 으로만 동작합니다.
# ─────────────────────────────────────────────────────────────
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.29-alpine

COPY nginx/common.inc nginx/http.conf nginx/https.conf /etc/nginx/joopyter/
COPY nginx/40-joopyter-conf.sh /docker-entrypoint.d/40-joopyter-conf.sh
RUN chmod +x /docker-entrypoint.d/40-joopyter-conf.sh \
 && rm /etc/nginx/conf.d/default.conf

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80 443
