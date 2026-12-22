## 조사 화면 · 취소 요청과 처리 결과를 한눈에

보안 담당자가 승인 취소를 요청해도 실제로 취소되기까지는 시간이 걸립니다. 그래서 조사 화면에 **직원의 판정과 결제 처리 결과**를 나란히 표시했습니다. 한 사건에 결제가 여러 건 묶여 있어도 어떤 건이 아직 처리 중인지 알 수 있습니다.

Spring Boot와 JPA로 사건을 등록하거나 합치고 결제별 판정과 조치 내역을 조회하는 API를 만들었습니다. 보안 담당자의 사건 목록과 관리자용 운영 현황 화면은 React로 개발했습니다.

사건을 저장하면 팀에서 만든 보고서 모듈에 AI 조사 보고서를 요청합니다. 최신 자료로 보고서를 만드는 데 끝내 실패한 경우에만 담당자가 보고서 없이 판정할 수 있습니다.

[조치 내역 화면 #319](https://github.com/team-sweethan/DonWorry/pull/319) · [보고서 요청 처리 #103](https://github.com/team-sweethan/DonWorry/pull/103) · [수동 판정 조건](https://github.com/team-sweethan/DonWorry/blob/dev/docs/investigation/README.md)

## 목록 갱신 · 상태별 건수가 바뀔 때만 다시 조회

직원이 자리를 비워도 목록을 계속 조회하면 로그인 상태가 유지됐습니다. 목록을 열어 둔 동안에는 15초마다 상태별 건수만 확인합니다. 건수가 달라지면 목록을 새로 불러옵니다. 다른 탭으로 이동하거나 5분 동안 별다른 조작이 없으면 자동 조회를 멈춥니다. 탭으로 돌아오거나 새로고침하면 다시 시작합니다. 검색 조건과 페이지 번호는 주소에 남겨 상세 화면에서 돌아와도 같은 목록을 볼 수 있습니다.

[![시연용 사건 목록](/images/projects/cases.jpg)](/images/projects/cases.jpg)

시연 결제로 사건이 16건에서 17건으로 늘었을 때 목록이 갱신됐습니다. 그다음 조회에서는 건수가 그대로라 목록을 다시 요청하지 않았습니다.

[목록 자동 갱신 #555](https://github.com/team-sweethan/DonWorry/pull/555) · [검색 조건 유지 #244](https://github.com/team-sweethan/DonWorry/pull/244)

## 웹훅 테스트 · 취소 알림을 한 번밖에 보낼 수 없었던 이유

고객이 돈워리 결제창에서 모의 카드로 결제하면 돈워리는 쇼핑몰에 웹훅으로 결과를 알립니다. 쇼핑몰은 카드 정보를 받지 않고도 결제 상태를 확인할 수 있습니다.

처음에는 결제 한 건을 기준으로 웹훅 전송 실패 횟수를 셌습니다. 코드 리뷰 중에 보류 알림이 292번 실패한 뒤 결제가 취소되는 경우를 살펴봤습니다. **취소 알림은 한 번만 실패해도 293회 한도에 걸려** 다시 보낼 수 없었습니다.

알림 ID가 바뀌면 실패 횟수와 재시도 간격을 초기화하도록 고쳤습니다. MariaDB 통합 테스트에서 같은 상황을 재현했을 때 취소 알림의 실패 횟수는 **1회**로 기록됐습니다.

첫 재시도는 5초 뒤에 합니다. 이후에는 간격을 두 배씩 늘리다가 5분부터는 같은 간격으로 보냅니다. 293회 연속 실패하면 약 24시간 만에 재전송을 멈춥니다.

[결제창 #425](https://github.com/team-sweethan/DonWorry/pull/425) · [웹훅 전송 #451](https://github.com/team-sweethan/DonWorry/pull/451) · [재전송 한도 테스트 #457](https://github.com/team-sweethan/DonWorry/pull/457) · [첫 재시도 5초로 변경 #466](https://github.com/team-sweethan/DonWorry/pull/466)

## 협업 · 두 서비스의 결제 상태를 맞추는 규칙

결제 담당자가 취업으로 교육을 먼저 마쳐 팀원들과 업무를 다시 나눴습니다. 저는 이상거래 조사에 이어 결제창과 웹훅을 맡았습니다.

[스윗한 케이크샵](/projects/cakeshop)은 웹훅의 서명을 확인한 뒤 돈워리에서 최신 상태를 조회합니다. 이전 알림이 뒤늦게 도착해도 최신 결과가 덮어쓰이지 않도록 이 규칙을 결제 연동 설계 문서에 정리했습니다.

팀의 코드 리뷰 기준도 정리했습니다. GitHub Actions로 이슈와 PR, 설계 문서를 Notion에 모아 팀원들이 한곳에서 확인할 수 있게 했습니다.

[결제 연동 설계 #403](https://github.com/team-sweethan/DonWorry/pull/403) · [Notion 자동 동기화 #215](https://github.com/team-sweethan/DonWorry/pull/215)

## 의견 조율 · 돈워리의 서버 구조를 정한 과정

첫 프로젝트인 스윗한 케이크샵에서는 레이어드 구조를 썼습니다. 돈워리를 시작할 때 한 팀원은 이미 익숙한 구조를 그대로 쓰자고 했습니다. 다른 팀원은 교육을 받는 동안 Spring Modulith를 써 보고 싶다고 했습니다.

저는 팀장으로서 두 사람의 이야기를 먼저 들었습니다. 그다음 팀원들과 기존 구조에서 그대로 쓸 수 있는 부분을 짚어 보고 일정 안에 Spring Modulith를 익혀 적용할 수 있을지 얘기했습니다.

논의 끝에 **Spring Modulith를 도입하기로 했습니다.** 하나의 Spring Boot 애플리케이션을 결제, 조사 등 다섯 개의 모듈로 나눴습니다. 모듈 안에서는 익숙한 레이어드 구조를 유지했습니다. 제가 맡은 조사 모듈에서도 컨트롤러, 서비스, 저장소를 나눴습니다. 조사 화면에 결제 내역이 필요할 때는 결제 모듈이 공개한 API로 조회했습니다.

[Spring Modulith를 선택한 이유](https://github.com/team-sweethan/DonWorry/blob/dev/docs/modulith/02-why.md) · [모듈별 역할과 구조](https://github.com/team-sweethan/DonWorry/blob/dev/docs/modulith/03-module-structure.md)
