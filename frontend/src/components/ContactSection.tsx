import { useEffect, useState } from 'react'

interface Props {
  email: string | null
  githubUrl: string | null
}

/** 메인 맨 아래 연락처. 이메일이 없으면 섹션을 숨깁니다. */
export function ContactSection({ email, githubUrl }: Props) {
  const [copied, setCopied] = useState(false)

  // "복사됨" 표시는 잠깐만 보여 줍니다
  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  if (!email) return null

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
    } catch {
      // 클립보드를 쓸 수 없는 환경(권한 거부 등)에서는 메일 링크만 쓰면 됩니다
    }
  }

  return (
    <section id="contact" className="section contact">
      <h2 className="section-title">Contact</h2>
      <p className="contact-lead">
        채용이나 협업 제안은 언제든 환영합니다.
        <br />
        메일 주시면 빠르게 답장드릴게요.
      </p>

      <div className="contact-actions">
        <a className="contact-email" href={`mailto:${email}`}>
          {email}
        </a>
        <button type="button" className="link-button contact-copy" onClick={copyEmail}>
          {copied ? '복사됨 ✓' : '주소 복사'}
        </button>
        {githubUrl && (
          <a className="link-button" href={githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {copied ? '이메일 주소를 복사했습니다.' : ''}
      </p>
    </section>
  )
}
