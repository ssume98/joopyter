#!/bin/sh
# nginx 공식 이미지가 시작할 때 실행하는 스크립트 (/docker-entrypoint.d/)
# 인증서가 있으면 https.conf, 없으면 http.conf 를 사용합니다.
set -e

CERT=/etc/letsencrypt/live/joopyter.shop/fullchain.pem

if [ -f "$CERT" ]; then
    cp /etc/nginx/joopyter/https.conf /etc/nginx/conf.d/joopyter.conf
    echo "joopyter: 인증서 있음 → HTTPS 설정 사용"
    # certbot 이 인증서를 갱신하면 반영되도록 6시간마다 설정 다시 읽기
    ( while :; do sleep 6h; nginx -s reload; done ) &
else
    cp /etc/nginx/joopyter/http.conf /etc/nginx/conf.d/joopyter.conf
    echo "joopyter: 인증서 없음 → HTTP(80) 설정 사용"
fi
