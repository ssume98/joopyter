import { useState } from 'react'
import type { Profile } from '../api/types'
import { Paragraphs } from './Paragraphs'

interface Props {
  profile: Profile
}

/**
 * 소개 영역 오른쪽 이미지.
 * - 이미지가 지정되어 있으면 보여주고, 불러오기에 실패하면 자리를 숨깁니다.
 * - 개발 중(npm run dev)에 이미지가 없으면 자리 표시만 보여서 어디에 들어가는지 알 수 있게 합니다.
 *   배포된 사이트에서는 이미지가 없으면 글만 보입니다.
 */
function HeroImage({ src, alt }: { src: string | null; alt: string }) {
  const [failed, setFailed] = useState(false)

  // hero-media-frame: 사진 뒤에 살짝 비껴 놓인 색 블록(입체감)을 그리는 바깥 틀
  if (src && !failed) {
    return (
      <div className="hero-media-frame">
        <div className="hero-media">
          <img className="hero-image" src={src} alt={alt} onError={() => setFailed(true)} />
        </div>
      </div>
    )
  }

  if (import.meta.env.DEV) {
    return (
      <div className="hero-media-frame" aria-hidden="true">
        <div className="hero-media hero-media--placeholder">
          <span>
            이미지 자리
            <br />
            <code>profile.yml → image</code>
          </span>
        </div>
      </div>
    )
  }

  return null
}

export function Hero({ profile }: Props) {
  return (
    <section className="hero">
      <div className="hero-text">
        <p className="eyebrow">ABOUT ME</p>
        <h1 className="hero-title">
          {profile.headline}<br /><span className="hero-name">{profile.name}</span>입니다.
        </h1>
        <Paragraphs className="hero-intro" text={profile.intro} />
        <div className="links">
          <a className="link-button primary" href="#projects">프로젝트 보기 ↓</a>
          {profile.githubUrl && (
            <a className="link-button" href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          )}
          {profile.email && (
            <a className="link-button" href={`mailto:${profile.email}`}>
              이메일
            </a>
          )}
        </div>
      </div>

      <HeroImage src={profile.imageUrl} alt={`${profile.name} 사진`} />
    </section>
  )
}
