## 조사 화면 · 취소 요청과 처리 결과를 한눈에

보안 담당자가 승인 취소를 요청해도 실제로 취소되기까지는 시간이 걸립니다. 그래서 조사 화면에 **직원의 판정과 결제 처리 결과**를 나란히 표시했습니다. 한 사건에 결제가 여러 건 묶여 있어도 어떤 건이 아직 처리 중인지 알 수 있습니다.

Spring Boot와 JPA로 사건을 등록하거나 합치고 결제별 판정과 조치 내역을 조회하는 API를 만들었습니다. React에서는 검색어와 필터, 페이지 번호를 주소에 남겨 상세 화면에서 돌아와도 보던 목록이 그대로 열립니다.

사건을 저장하면 팀원이 개발한 기능을 호출해 AI 조사 보고서를 요청합니다. 조사 자료가 바뀌면 최신 자료로 다시 요청하고 끝내 보고서를 만들지 못했을 때만 담당자가 보고서 없이 판정할 수 있게 했습니다.

[조치 내역 화면 #319](https://github.com/team-sweethan/DonWorry/pull/319) · [보고서 요청 처리 #103](https://github.com/team-sweethan/DonWorry/pull/103) · [수동 판정 조건](https://github.com/team-sweethan/DonWorry/blob/dev/docs/investigation/README.md)

## 목록 갱신 · 새 사건을 어떻게 알릴까

사건 목록을 주기적으로 불러오면 매번 결제 내역과 보고서까지 읽어야 합니다. 직원이 자리를 비워도 로그인 상태가 유지되는 문제도 있었습니다.

저는 목록을 열어 둔 동안 **15초마다 상태별 건수만 확인**하고 건수가 바뀔 때만 목록을 다시 요청했습니다. 5분이 지나거나 다른 탭으로 옮기면 조회를 멈추고 새로고침하거나 탭으로 돌아오면 다시 5분간 조회합니다.

[![시연용 사건 목록](/images/projects/cases.jpg)](/images/projects/cases.jpg)

시연 당시 열린 사건이 16건에서 17건으로 늘자 목록을 다시 요청했습니다. 그다음에는 건수가 그대로여서 목록을 요청하지 않았습니다.

이후 팀원은 담당자가 사건을 읽는 도중에 목록 순서가 바뀌지 않도록 화면을 수정했습니다. 지금은 변경 사실을 먼저 알리고 직원이 **목록에 반영**을 누르면 새 목록을 보여 줍니다.

[제가 구현한 건수 확인과 갱신 #555](https://github.com/team-sweethan/DonWorry/pull/555) · [팀원의 후속 변경 #760](https://github.com/team-sweethan/DonWorry/pull/760) · [검색 조건 유지 #244](https://github.com/team-sweethan/DonWorry/pull/244)

## 웹훅 테스트 · 취소 알림을 한 번밖에 보낼 수 없던 이유

돈워리는 모의 카드 결제 결과를 웹훅으로 쇼핑몰에 알립니다. 쇼핑몰에서는 카드 정보를 받지 않고도 결제 상태를 확인할 수 있습니다.

처음에는 같은 결제에 속한 알림의 전송 실패 횟수를 합쳐서 셌습니다. 보류 알림이 292번 실패한 뒤 결제가 취소되면 새 취소 알림은 한 번만 실패해도 293회 한도에 걸렸습니다.

AI 코드 리뷰에서 이 문제를 확인하고 알림 ID가 바뀌면 실패 횟수와 재시도 간격을 초기화하도록 고쳤습니다. MariaDB 통합 테스트로 같은 상황을 재현하자 취소 알림의 첫 실패가 **1회**로 기록됐습니다.

첫 재시도는 5초 뒤에 합니다. 이후 간격을 최대 5분까지 두 배씩 늘리고 약 24시간 동안 같은 알림을 보내지 못하면 멈춥니다.

[결제창 #425](https://github.com/team-sweethan/DonWorry/pull/425) · [웹훅 전송 #451](https://github.com/team-sweethan/DonWorry/pull/451) · [재전송 한도 테스트 #457](https://github.com/team-sweethan/DonWorry/pull/457) · [첫 재시도 5초로 변경 #466](https://github.com/team-sweethan/DonWorry/pull/466)

## 결제 연동 · 알림 순서가 뒤바뀌어도 주문 상태를 맞추는 방법

결제 담당자가 취업으로 교육을 먼저 마쳐 팀원들과 업무를 다시 나눴습니다. 저는 이상거래 조사에 이어 결제창과 웹훅을 맡았습니다.

[스윗한 케이크샵](/projects/cakeshop)은 웹훅의 서명을 확인한 뒤 돈워리에서 최신 상태를 조회합니다. 이전 알림이 뒤늦게 도착해도 최신 결과가 덮어쓰이지 않도록 이 규칙을 결제 연동 설계 문서에 정리했습니다.

쇼핑몰 개발자가 연동할 때 필요한 내용도 따로 썼습니다. 결제창을 여는 방법부터 알림을 놓쳤을 때 결과를 확인하는 방법까지 예제와 함께 정리했습니다.

[결제 연동 설계 #403](https://github.com/team-sweethan/DonWorry/pull/403) · [쇼핑몰 개발자용 연동 안내 #800](https://github.com/team-sweethan/DonWorry/pull/800)

## 의견 조율 · 돈워리의 서버 구조를 정한 과정

한 팀원은 첫 프로젝트인 케이크샵에서 쓴 레이어드 구조를 유지하자고 했습니다. 다른 팀원은 교육을 받는 동안 Spring Modulith를 써 보자고 했습니다.

팀장으로서 두 사람의 이야기를 듣고 팀원들과 남은 일정 안에 무엇을 새로 익혀야 할지, 기존 방식을 어디까지 유지할 수 있을지 논의했습니다.

저희는 **Spring Modulith**로 하나의 Spring Boot 애플리케이션을 결제, 조사 등 다섯 모듈로 나누고 각 모듈 안에서는 레이어드 구조를 유지했습니다. 제가 맡은 조사 기능에서는 결제 모듈이 공개한 API로 결제 내역을 조회했습니다.

코드 리뷰 기준을 문서로 남겼고 GitHub Actions로 이슈와 PR, 설계 문서를 Notion에 모았습니다.

[도입 배경](https://github.com/team-sweethan/DonWorry/blob/dev/docs/modulith/02-why.md) · [모듈별 역할](https://github.com/team-sweethan/DonWorry/blob/dev/docs/modulith/03-module-structure.md) · [Notion 자동 동기화 #215](https://github.com/team-sweethan/DonWorry/pull/215)

## 관리자 홈 · 지금 처리할 일을 먼저 보여 주는 화면

예전에는 관리자 홈에 전체 계정 수와 가맹점 수가 먼저 보였습니다. 검토할 이용 신청이 있는지, 가맹점 계정에 이상이 있는지 확인하려면 메뉴를 따로 열어 봐야 했습니다.

기존 API로 받은 정보를 React 화면에 다시 배치했습니다. 맨 위에는 처리할 일의 합계와 운영 상태를 표시했습니다. 그 아래에는 업무를 메뉴별로 모아 항목을 누르면 바로 처리 화면이 열리도록 했습니다. 가맹점 계정의 접근 거부 건수는 최근 7일간의 추이를 차트로 보여 줍니다.

[![돈워리 관리자 홈에서 처리할 일을 메뉴별로 모아 놓은 화면](/images/projects/donworry-admin.png)](/images/projects/donworry-admin.png)

*관리자 홈의 ‘처리할 일’ 화면입니다. 건수와 접근 감시 내역은 가렸습니다.*

[관리자 홈 구현과 테스트 #774](https://github.com/team-sweethan/DonWorry/pull/774)
