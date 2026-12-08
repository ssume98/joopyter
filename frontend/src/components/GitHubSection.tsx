import { api } from '../api/client'
import type { GitHubRepo } from '../api/types'
import { useApi } from '../hooks/useApi'

interface Props {
  githubUrl: string
}

/** 2026-12-08T00:00:00Z → 2026.12.08 (한국 시간 기준) */
function formatDate(iso: string): string {
  const parts = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(iso))
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('year')}.${get('month')}.${get('day')}`
}

function RepoCard({ repo }: { repo: GitHubRepo }) {
  return (
    <li className="repo">
      <a className="repo-name" href={repo.url} target="_blank" rel="noopener noreferrer">
        {repo.name}
      </a>
      <p className="repo-desc">{repo.description ?? '설명 없음'}</p>
      <p className="repo-meta muted">
        {repo.language && <span>{repo.language}</span>}
        {repo.stars > 0 && <span>★ {repo.stars}</span>}
        {repo.pushedAt && <span>{formatDate(repo.pushedAt)} 업데이트</span>}
      </p>
    </li>
  )
}

/**
 * 소개 정보와 따로 불러옵니다. GitHub 응답이 느리거나 실패해도 나머지 화면은 먼저 보입니다.
 */
export function GitHubSection({ githubUrl }: Props) {
  const state = useApi(api.githubRepos)

  return (
    <section id="github" className="section">
      <h2 className="section-title">Recently on GitHub</h2>

      {state.status === 'loading' && <p className="muted">불러오는 중…</p>}

      {state.status === 'success' && state.data.length > 0 && (
        <ul className="repo-grid">
          {state.data.map((repo) => (
            <RepoCard key={repo.name} repo={repo} />
          ))}
        </ul>
      )}

      {(state.status === 'error' || (state.status === 'success' && state.data.length === 0)) && (
        <p className="muted">
          지금은 GitHub 정보를 불러오지 못했어요.{' '}
          <a href={githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub에서 보기 ↗
          </a>
        </p>
      )}
    </section>
  )
}
