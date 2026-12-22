## 두 프로젝트를 하나의 주문으로 연결했습니다

신한DS 금융SW 아카데미 첫 프로젝트에서 팀원들과 전체 테이블 관계도(ERD)를 함께 설계하고, 그중 회원과 장바구니 테이블을 맡았습니다. 두 번째 프로젝트에서는 쇼핑몰에 [돈워리](/projects/donworry)의 모의 카드 결제창을 연결했습니다.

[처음 만든 쇼핑몰](https://github.com/team-sweethan/cakeshop) · [돈워리를 연동한 버전](https://github.com/team-sweethan/cakeshop_refactoring)

## 결제하는 동안 장바구니 수량을 바꾸면

케이크 한 개를 주문한 고객이 결제 도중 다른 탭에서 수량을 두 개로 바꿨다고 가정해 봤습니다. 결제가 끝났다고 장바구니를 비우면 고객이 방금 바꾼 수량도 사라집니다.

수량을 바꿀 때와 결제 후 장바구니를 정리할 때 같은 회원의 장바구니 행을 잠그도록 했습니다. **주문 당시와 수량이 같은 항목만 지우기** 때문에 이 경우에는 두 개가 그대로 남습니다. 장바구니 정리는 결제가 확정된 뒤 별도 트랜잭션에서 실행해 정리에 실패해도 결제는 유지됩니다.

[장바구니 처리 규칙 #260](https://github.com/team-sweethan/cakeshop/pull/260) · [수량 변경 테스트](https://github.com/team-sweethan/cakeshop_refactoring/blob/dev/src/test/java/com/cakeshop/domain/cart/mapper/CartPaymentMapperTests.java)

## 주문은 만료됐는데 카드 승인이 남아 있다면

고객이 결제 직후 창을 닫고 승인 알림까지 늦어지면 10분이 지나 주문만 만료될 수 있습니다. 웹훅을 받으면 서명을 확인하고 돈워리에서 최신 상태를 조회합니다. 이와 별도로 **결과를 받지 못한 건은 처음부터 1분마다 조회**합니다.

만료된 주문도 결제 생성 시점부터 한 시간까지 조회합니다. 그 뒤에는 웹훅이 오면 확인합니다. 승인이 남아 있으면 취소를 요청하고, 응답을 받지 못하면 같은 결제 ID로 만든 키를 다시 보냅니다. MariaDB 통합 테스트에서 같은 건을 다시 처리해도 취소는 한 번만 반영됐습니다.

[결제 상태 조회 #26](https://github.com/team-sweethan/cakeshop_refactoring/pull/26) · [만료 주문의 승인 취소 #30](https://github.com/team-sweethan/cakeshop_refactoring/pull/30)

## 매장이 보고 있던 탭은 그대로 둡니다

주문 상태를 DB에 저장한 뒤 WebSocket으로 고객과 매장에 주문 ID만 보냅니다. 화면에서는 해당 주문을 다시 조회해 바뀐 부분만 갱신합니다. 매장 직원은 다른 주문을 확인하다가 알림을 받아도 보던 탭을 잃지 않습니다.

[실시간 주문 알림 #57](https://github.com/team-sweethan/cakeshop_refactoring/pull/57)

## 회원 가입부터 계정 정지까지

이메일 인증과 비밀번호 재설정, Google·카카오 로그인, 마이페이지를 만들었습니다. Spring Security로 고객과 관리자 권한을 나누고, 관리자가 회원을 정지하면 기존 로그인 세션도 만료되도록 했습니다. 프로필 이미지를 바꿀 때는 DB에 변경 사항이 저장된 뒤에 S3에서 이전 파일을 지웁니다.

Thymeleaf로 만든 회원 화면에서는 스크린 리더로도 작업의 성공 여부와 오류 내용을 확인할 수 있도록 안내 문구를 손봤습니다.

[회원 화면 접근성 #350](https://github.com/team-sweethan/cakeshop/pull/350)
