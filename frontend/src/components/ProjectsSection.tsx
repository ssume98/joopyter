import { useMemo, type CSSProperties } from 'react'
import type { Project, StackGroup } from '../api/types'
import { Paragraphs } from './Paragraphs'
import { createTechToneLookup } from './stackTones'

interface Props {
  projects: Project[]
  /** 기술 태그 색을 기술 스택 분야 색과 맞추기 위해 사용 */
  stacks: StackGroup[]
}

/** period 문구에서 역할 배지를 뽑습니다. 예) "… · 6인 팀장" → 팀장 */
function roleBadge(period: string): string | null {
  if (period.includes('팀장')) return '팀장'
  if (period.includes('팀원')) return '팀원'
  if (period.includes('개인')) return '개인'
  return null
}

export function ProjectsSection({ projects, stacks }: Props) {
  const toneOf = useMemo(() => createTechToneLookup(stacks), [stacks])

  if (projects.length === 0) return null

  return (
    <section id="projects" className="section">
      <h2 className="section-title">Projects</h2>
      <ul className="project-list">
        {projects.map((project) => {
          const badge = roleBadge(project.period)
          return (
            <li className="project" key={project.name}>
              <div className="project-head">
                <h3 className="project-name">
                  {project.url ? (
                    <a href={project.url} target="_blank" rel="noopener noreferrer">
                      {project.name}
                    </a>
                  ) : (
                    project.name
                  )}
                  {badge && <span className={badge === '팀장' ? 'badge badge--lead' : 'badge'}>{badge}</span>}
                </h3>
                <span className="muted">{project.period}</span>
              </div>
              {project.summary && <Paragraphs className="project-summary" text={project.summary} />}
              {(project.demo || project.url) && (
                <div className="project-links">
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
