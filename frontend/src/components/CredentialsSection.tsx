import type { Credential } from '../api/types'

interface Props {
  certifications: Credential[]
  awards: Credential[]
}

function CredentialList({ title, items }: { title: string; items: Credential[] }) {
  if (items.length === 0) return null

  return (
    <div className="credential-group">
      <h3 className="credential-group-title">{title}</h3>
      <ul className="credential-list">
        {items.map((item) => (
          <li className="credential" key={`${item.name}-${item.date}`}>
            <div>
              <p className="credential-name">{item.name}</p>
              <p className="credential-issuer muted">{item.issuer}</p>
            </div>
            <span className="credential-date muted">{item.date}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** 메인 맨 아래의 자격증 · 수상 목록 */
// 백엔드가 아직 이전 버전이라 값이 없어도 화면 전체가 깨지지 않게 기본값 []
export function CredentialsSection({ certifications = [], awards = [] }: Partial<Props>) {
  if (certifications.length === 0 && awards.length === 0) return null

  return (
    <section id="credentials" className="section">
      <h2 className="section-title">Certifications &amp; Awards</h2>
      <div className="credentials">
        <CredentialList title="자격증" items={certifications} />
        <CredentialList title="수상" items={awards} />
      </div>
    </section>
  )
}
