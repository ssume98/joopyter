import { useCallback, useEffect } from 'react'
import { ApiError, api } from '../api/client'
import { Paragraphs } from '../components/Paragraphs'
import { ProjectPreview } from '../components/ProjectPreview'
import { periodLabel, roleBadge } from '../components/projectRole'
import { useApi } from '../hooks/useApi'

interface Props {
  slug: string
}

/** 메인의 프로젝트 목록으로 돌아가는 링크 (주소 끝 #projects 로 그 위치까지 내려감) */
function BackLink() {
  return (
    <a className="back-link" href="/#projects">
      ← 프로젝트 목록
    </a>
  )
}

/**
 * 프로젝트 상세 (/projects/{slug}).
 * 본문은 백엔드가 마크다운을 HTML 로 바꿔 준 것을 그대로 넣습니다.
 * 본문은 사이트 주인이 직접 쓴 파일이고, 백엔드에서 글 안의 HTML 태그를 막아 둡니다.
 */
export function ProjectDetailPage({ slug }: Props) {
  const fetcher = useCallback((signal: AbortSignal) => api.project(slug, signal), [slug])
  const state = useApi(fetcher)
  const project = state.status === 'success' ? state.data : null

  useEffect(() => {
    if (project) document.title = `${project.name} · 주수민 프로젝트`
  }, [project])

  if (state.status === 'loading') {
    return <p className="page-status muted">불러오는 중…</p>
  }

  if (state.status === 'error') {
    const notFound = state.error instanceof ApiError && state.error.status === 404
    return (
      <div className="page-status">
        <p className="muted">
          {notFound ? '찾으시는 프로젝트가 없어요.' : '프로젝트를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'}
        </p>
        <BackLink />
      </div>
    )
  }

  const badge = roleBadge(state.data.period)
  const detail = state.data

  return (
    <article className="project-detail" data-project={detail.slug}>
      <BackLink />

      <header className="project-detail-head">
        <h1 className="project-detail-title">
          {detail.name}
          {badge && <span className={badge === '팀장' ? 'badge badge--lead' : 'badge'}>{badge}</span>}
        </h1>
        <p className="muted">{periodLabel(detail.period)}</p>
        {detail.summary && <Paragraphs className="project-summary" text={detail.summary} />}

        {(detail.demo || detail.url) && (
          <div className="project-links">
            {detail.demo && (
              <a className="project-link project-link--demo" href={detail.demo} target="_blank" rel="noopener noreferrer">
                사이트 방문 ↗
              </a>
            )}
            {detail.url && (
              <a className="project-link" href={detail.url} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
            )}
          </div>
        )}

        <div className="tags">
          {detail.tech.map((t) => (
            <span className="tag" key={t}>
              {t}
            </span>
          ))}
        </div>
      </header>

      <ProjectPreview slug={detail.slug} />
      <div className="prose" dangerouslySetInnerHTML={{ __html: detail.contentHtml }} />

      <footer className="project-detail-foot">
        <BackLink />
      </footer>
    </article>
  )
}
