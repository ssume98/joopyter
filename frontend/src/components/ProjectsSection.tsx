import type { Project } from '../api/types'

interface Props {
  projects: Project[]
}

export function ProjectsSection({ projects }: Props) {
  if (projects.length === 0) return null

  return (
    <section id="projects" className="section">
      <h2 className="section-title">Projects</h2>
      <ul className="project-list">
        {projects.map((project) => (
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
              </h3>
              <span className="muted">{project.period}</span>
            </div>
            <p className="project-summary">{project.summary}</p>
            <div className="tags">
              {project.tech.map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
