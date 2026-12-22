const previews: Record<string, { src: string; caption: string }> = {
  donworry: { src: 'donworry.jpg', caption: '보안 담당자가 판정과 실제 처리 결과를 비교하는 조치 내역' },
  cakeshop: { src: 'cakeshop.jpg', caption: '케이크샵에서 연 돈워리 모의 카드 결제창' },
  joopyter: { src: 'joopyter.svg', caption: 'React 화면과 Spring Boot API를 EC2에 배포하는 구조' },
  gatchigallae: { src: 'gatchigallae.jpg', caption: '월별 가입자 수와 게시글 수를 보여 주는 관리자 대시보드' },
}

interface Props {
  slug: string | null
  detailHref?: string
}

/** 목록에서는 상세 페이지로, 상세 페이지에서는 원본 이미지로 연결합니다. */
export function ProjectPreview({ slug, detailHref }: Props) {
  const preview = slug && previews[slug]
  if (!preview) return null
  const src = '/images/projects/' + preview.src

  return (
    <figure className="project-preview">
      <a
        href={detailHref || src}
        target={detailHref ? undefined : '_blank'}
        rel={detailHref ? undefined : 'noopener noreferrer'}
        aria-label={preview.caption + (detailHref ? ' 상세 보기' : ' 원본 새 창에서 보기')}
      >
        <img src={src} alt={preview.caption} loading="lazy" />
      </a>
      {!detailHref && <figcaption>{preview.caption} · 클릭하면 크게 볼 수 있습니다.</figcaption>}
    </figure>
  )
}
