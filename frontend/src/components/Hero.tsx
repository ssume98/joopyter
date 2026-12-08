import type { Profile } from '../api/types'

interface Props {
  profile: Profile
}

export function Hero({ profile }: Props) {
  return (
    <section className="hero">
      <p className="eyebrow">{profile.headline}</p>
      <h1 className="hero-title">
        안녕하세요,
        <br />
        {profile.name}입니다.
      </h1>
      <p className="hero-intro">{profile.intro}</p>
      <div className="links">
        {profile.githubUrl && (
          <a className="link-button" href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
        )}
        {profile.email && (
          <a className="link-button" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        )}
      </div>
    </section>
  )
}
