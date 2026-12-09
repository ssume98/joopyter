interface Props {
  text: string
  className?: string
}

/**
 * profile.yml 에 적은 줄바꿈을 화면에 그대로 살려서 보여줍니다.
 * - 빈 줄: 문단 나누기 (문단 사이에 여백)
 * - 엔터 한 번: 같은 문단 안에서 줄바꿈
 */
export function Paragraphs({ text, className }: Props) {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <div className={['paragraphs', className].filter(Boolean).join(' ')}>
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  )
}
