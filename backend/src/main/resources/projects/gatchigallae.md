## DB 설계 · 여행 동행 커뮤니티의 전체 ERD

한국소프트웨어산업협회(KOSA) ERP 개발 과정에서 네 명이 함께 만든 서비스입니다. 저는 회원과 여행 일정, 동행 모집 글, 신고 등 서비스 전체의 테이블 관계도(ERD)를 그리고 Oracle DB를 설계했습니다.

[![같이갈래 전체 테이블 관계도](/images/projects/travel-erd.jpg)](/images/projects/travel-erd.jpg)

## 관리자 화면 · 보고 있는 페이지만 조회

프로젝트에 사용한 데이터는 회원 약 11만 건, 게시글 약 6만 건, 신고 약 4만 건이었습니다. 관리자가 목록을 열 때마다 현재 페이지에 필요한 행만 조회하도록 만들었습니다.

관리자 계정과 회원, 게시글, 신고를 관리하는 화면은 JavaScript와 jqGrid로 만들었습니다. 목록을 바꿀 때 필요한 데이터는 AJAX로 불러오고 대시보드에서는 월별 가입자 수와 게시글 수를 Chart.js로 그렸습니다.

[관리자 기능 코드](https://github.com/dustn5749/TANTAN/blob/main/src/main/java/com/team1/project/controller/AdminController.java)

## 신고 처리 · 신고가 누적된 회원의 이용 제한

신고가 5건 이상 쌓인 회원은 매일 새벽 4시에 이용을 제한하도록 Oracle 스케줄러를 설정했습니다. 이 프로젝트로 과정 최종 발표에서 최우수팀에 선정됐습니다.
