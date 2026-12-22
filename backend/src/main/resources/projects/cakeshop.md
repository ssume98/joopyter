## 담당 기능 · 쇼핑몰 개발과 결제 연동

신한DS 금융SW 아카데미 첫 프로젝트에서 팀원들과 함께 전체 테이블의 관계도(ERD)를 설계했습니다. 이 중 제가 맡은 테이블은 회원과 장바구니입니다. 두 번째 프로젝트에서는 쇼핑몰에 [돈워리](/projects/donworry)의 모의 카드 결제창을 연결했습니다.

[처음 만든 쇼핑몰](https://github.com/team-sweethan/cakeshop) · [돈워리를 연동한 버전](https://github.com/team-sweethan/cakeshop_refactoring)

## 장바구니 테스트 · 주문 도중 수량을 바꾼 경우

케이크 한 개를 주문하고 결제하는 사이에 다른 탭에서 수량을 두 개로 바꾸면 어떻게 될까요? 결제 직후 장바구니를 비우면 방금 바꾼 수량도 사라집니다.

수량 변경과 결제 후 정리 작업이 겹치면 같은 회원의 장바구니 행을 잠가 순서대로 처리합니다. 정리할 때는 **주문 당시와 수량이 같은 항목만 삭제**합니다.

MariaDB 테스트에서 수량이 한 개인 상품을 읽은 뒤 다른 트랜잭션에서 두 개로 바꿔 저장했습니다. 주문 수량을 한 개로 지정해 다시 조회하자 그 상품은 삭제 대상에서 빠졌습니다.

장바구니 정리는 결제가 확정된 뒤 별도 트랜잭션에서 실행합니다. 정리에 실패해도 결제는 유지됩니다.

[장바구니 처리 규칙 #260](https://github.com/team-sweethan/cakeshop/pull/260) · [수량 변경 테스트](https://github.com/team-sweethan/cakeshop_refactoring/blob/dev/src/test/java/com/cakeshop/domain/cart/mapper/CartPaymentMapperTests.java)

## 승인 취소 · 주문 만료 후에도 남아 있는 카드 승인

고객이 결제창을 닫고 승인 알림까지 늦어지면 카드 승인은 났는데 10분이 지나 주문만 만료될 수 있습니다.

웹훅을 받으면 서명을 확인한 뒤 돈워리에서 최신 상태를 조회합니다. 웹훅과 별개로 **결제 결과가 확인되지 않은 건은 처음부터 1분마다 조회**합니다.

주문이 만료돼도 아직 취소 요청이 없는 건은 결제 요청 시점부터 한 시간 동안 조회합니다. 그 뒤에는 웹훅이 올 때 확인합니다.

만료된 주문에 승인이 남아 있으면 돈워리에 취소를 요청합니다. 응답이 없어 다시 요청할 때는 처음과 같은 키를 씁니다. MariaDB 통합 테스트에서는 같은 취소 결과를 두 번 전달해도 케이크샵에 취소 기록이 한 건만 남았습니다.

[결제 상태 조회 #26](https://github.com/team-sweethan/cakeshop_refactoring/pull/26) · [만료 주문의 승인 취소 #30](https://github.com/team-sweethan/cakeshop_refactoring/pull/30)

## 실시간 알림 · 매장 직원이 보던 탭 유지

주문 상태를 DB에 저장한 뒤 WebSocket으로 고객과 매장에 주문 ID만 보냅니다. 화면에서는 해당 주문을 다시 조회해 바뀐 부분만 갱신합니다. 매장 직원이 다른 주문을 확인할 때 알림이 와도 보고 있던 탭은 바뀌지 않습니다.

[실시간 주문 알림 #57](https://github.com/team-sweethan/cakeshop_refactoring/pull/57)

## 회원 관리 · 가입부터 계정 정지까지

이메일 인증과 비밀번호 재설정, Google·카카오 로그인, 마이페이지를 만들었습니다. Spring Security로 고객과 관리자 권한을 나눴습니다. 관리자가 회원을 정지하면 기존 로그인 세션도 만료되도록 했습니다. 프로필 이미지를 바꿀 때는 DB에 변경 사항이 저장된 뒤에 S3에서 이전 파일을 지웁니다.

Thymeleaf로 만든 회원 화면에서는 스크린 리더로도 작업의 성공 여부와 오류 내용을 확인할 수 있도록 안내 문구를 손봤습니다.

[회원 정지와 세션 만료 #64](https://github.com/team-sweethan/cakeshop/pull/64) · [이메일 인증 #219](https://github.com/team-sweethan/cakeshop/pull/219) · [회원 화면 접근성 #350](https://github.com/team-sweethan/cakeshop/pull/350)
