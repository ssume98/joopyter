# 사이트에서 쓰는 이미지

이 폴더에 넣은 파일은 `/images/파일명` 주소로 열립니다.

- 소개 영역 사진: 예) `profile.jpg` 를 넣고
  `backend/src/main/resources/profile.yml` 의 `image: "/images/profile.jpg"` 로 지정
- 세로형(4:5) 사진이 가장 잘 맞습니다. 증명사진 비율 그대로 써도 됩니다. (비율이 다르면 위쪽 기준으로 잘림)
- 용량은 500KB 이하를 권장합니다.

- 링크 공유 미리보기 이미지: `og-image.png` (1200×630)
  원본은 `frontend/og/og-image.html` 이고, 다시 만드는 명령은 그 파일 맨 위에 있습니다.
