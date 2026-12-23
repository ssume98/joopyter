import { useCallback, useEffect, useMemo } from 'react'
import { ApiError, api } from '../api/client'
import { Paragraphs } from '../components/Paragraphs'
import { ProjectPreview } from '../components/ProjectPreview'
import { periodLabel, roleBadge } from '../components/projectRole'
import { useApi } from '../hooks/useApi'

interface Props {
  slug: string
}

/** 글의 소제목에서 가운데점 앞의 짧은 이름만 바로가기에 씁니다. */
function articleWithContents(html: string) {
  const template = document.createElement('template')
  template.innerHTML = html
  const links = Array.from(template.content.querySelectorAll('h2'), (heading, index) => {
    const label = heading.textContent.split(' · ')[0].trim()
    heading.id = 'section-' + (index + 1)
    return { id: heading.id, label }
  })
  // 작은 화면에서는 첫 문단을 대표 이미지보다 먼저 보여 줍니다.
  const intro = document.createElement('div')
  const heading = template.content.firstElementChild
  const paragraph = heading?.nextElementSibling
  if (heading?.tagName === 'H2' && paragraph?.tagName === 'P') {
    intro.append(heading, paragraph)
  }
  return { intro: intro.innerHTML, html: template.innerHTML, links }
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

  const article = useMemo(() => articleWithContents(project?.contentHtml ?? ''), [project])

  useEffect(() => {
    if (!project) return
    document.title = `${project.name} · 주수민 프로젝트`
    // API 응답을 받은 뒤 주소에 지정된 소제목으로 이동합니다.
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView()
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

      {article.links.length > 1 && (
        <nav className="project-contents" aria-label="프로젝트 바로가기">
          {article.links.map(({ id, label }) => (
            <a key={id} href={'#' + id}>{label}</a>
          ))}
        </nav>
      )}
      <div className="project-intro">
        <ProjectPreview slug={detail.slug} />
        {article.intro && <div className="prose" dangerouslySetInnerHTML={{ __html: article.intro }} />}
      </div>
      <div className="prose" dangerouslySetInnerHTML={{ __html: article.html }} />

      <footer className="project-detail-foot">
        <BackLink />
      </footer>
    </article>
  )
}
