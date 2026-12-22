import { useMemo, type CSSProperties } from 'react'
import type { Project, StackGroup } from '../api/types'
import { Paragraphs } from './Paragraphs'
import { ProjectPreview } from './ProjectPreview'
import { periodLabel, roleBadge } from './projectRole'
import { createTechToneLookup } from './stackTones'

interface Props {
  projects: Project[]
  /** 기술 태그 색을 기술 스택 분야 색과 맞추기 위해 사용 */
  stacks: StackGroup[]
}

export function ProjectsSection({ projects, stacks }: Props) {
  const toneOf = useMemo(() => createTechToneLookup(stacks), [stacks])

  if (projects.length === 0) return null

  return (
    <section id="projects" className="section">
      <h2 className="section-title">대표 프로젝트</h2>
      <ul className="project-list">
        {projects.map((project) => {
          const badge = roleBadge(project.period)
          // 상세 페이지가 있으면 제목은 상세로, 없으면 GitHub 로
          const detailHref = project.hasDetail && project.slug ? `/projects/${project.slug}` : null
          return (
            <li className="project" key={project.name} data-project={project.slug}>
              {detailHref && <ProjectPreview slug={project.slug} detailHref={detailHref} />}
              <div className="project-head">
                <h3 className="project-name">
                  {detailHref ? (
                    <a href={detailHref}>{project.name}</a>
                  ) : project.url ? (
                    <a href={project.url} target="_blank" rel="noopener noreferrer">
                      {project.name}
                    </a>
                  ) : (
                    project.name
                  )}
                  {badge && <span className={badge === '팀장' ? 'badge badge--lead' : 'badge'}>{badge}</span>}
                </h3>
                <span className="muted">{periodLabel(project.period)}</span>
              </div>
              {project.summary && <Paragraphs className="project-summary" text={project.summary} />}
              {(detailHref || project.demo || project.url) && (
                <div className="project-links">
                  {detailHref && (
                    <a className="project-link project-link--detail" href={detailHref}>
                      자세히 보기 →
                    </a>
                  )}
                  {project.demo && (
                    <a className="project-link project-link--demo" href={project.demo} target="_blank" rel="noopener noreferrer">
                      사이트 방문 ↗
                    </a>
                  )}
                  {project.url && (
                    <a className="project-link" href={project.url} target="_blank" rel="noopener noreferrer">
                      GitHub ↗
                    </a>
                  )}
                </div>
              )}
              <div className="tags">
                {project.tech.map((t) => {
                  const tone = toneOf(t)
                  return (
                    <span
                      className={tone ? 'tag tag--toned' : 'tag'}
                      key={t}
                      style={tone ? ({ '--tone': tone } as CSSProperties) : undefined}
                    >
                      {t}
                    </span>
                  )
                })}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
