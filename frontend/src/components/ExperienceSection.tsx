import type { Experience } from '../api/types'

interface Props {
  experiences: Experience[]
}

/** 경력 · 교육 타임라인 (profile.yml 에 적은 순서대로, 최근 것이 위) */
// 백엔드가 아직 이전 버전이라 값이 없어도 화면 전체가 깨지지 않게 기본값 []
export function ExperienceSection({ experiences = [] }: Partial<Props>) {
  if (experiences.length === 0) return null

  return (
    <section id="experience" className="section">
      <h2 className="section-title">Experience</h2>
      <ol className="timeline">
        {experiences.map((item) => (
          <li className="timeline-item" key={`${item.period}-${item.organization}`}>
            <p className="timeline-period muted">{item.period}</p>
            <div className="timeline-body">
              <h3 className="timeline-org">
                {item.organization}
                {item.type && <span className="badge">{item.type}</span>}
              </h3>
              {item.role && <p className="timeline-role">{item.role}</p>}
              {item.details.length > 0 && (
                <ul className="timeline-details">
                  {item.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
