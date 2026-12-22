import { api } from '../api/client'
import { useApi } from '../hooks/useApi'

const github = 'https://github.com/'
const examples = [
  {
    name: '돈워리',
    repo: 'team-sweethan/DonWorry',
    links: [
      ['사건 목록 자동 갱신 #555', 'team-sweethan/DonWorry/pull/555'],
      ['웹훅 재전송 테스트 #457', 'team-sweethan/DonWorry/pull/457'],
    ],
  },
  {
    name: '스윗한 케이크샵',
    repo: 'team-sweethan/cakeshop_refactoring',
    links: [
      ['장바구니 동시 수정 #260', 'team-sweethan/cakeshop/pull/260'],
      ['만료 주문 승인 취소 #30', 'team-sweethan/cakeshop_refactoring/pull/30'],
    ],
  },
  {
    name: 'Joopyter',
    repo: 'ssume98/joopyter',
    links: [
      ['저장소 조회 테스트', 'ssume98/joopyter/blob/main/backend/src/test/java/shop/joopyter/blog/github/GitHubServiceTest.java'],
      ['자동 배포 기록', 'ssume98/joopyter/actions/workflows/deploy.yml'],
    ],
  },
]

const date = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** GitHub가 느리거나 응답하지 않아도 코드와 테스트 링크는 바로 표시합니다. */
export function GitHubSection({ githubUrl }: { githubUrl: string }) {
  const result = useApi(api.githubRepos)
  const repos = result.status === 'success' ? result.data : []

  return (
    <section id="github" className="section">
      <h2 className="section-title">코드와 테스트</h2>
      <ul className="examples">
        {examples.map(({ name, repo, links }) => {
          const lastPush = repos.find((item) => item.fullName?.toLowerCase() === repo.toLowerCase())?.pushedAt
          return (
            <li key={repo}>
              <div>
                <a className="example-title" href={github + repo} target="_blank" rel="noopener noreferrer">{name} ↗</a>
                {lastPush && <small>저장소 업데이트 <time dateTime={lastPush}>{date.format(new Date(lastPush))}</time></small>}
              </div>
              {links.map(([title, path]) => (
                <a className="example-link" key={path} href={github + path} target="_blank" rel="noopener noreferrer">{title} ↗</a>
              ))}
            </li>
          )
        })}
      </ul>
      <a className="profile-link" href={githubUrl} target="_blank" rel="noopener noreferrer">GitHub 프로필 보기 ↗</a>
    </section>
  )
}
