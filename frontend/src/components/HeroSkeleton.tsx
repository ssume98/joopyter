/**
 * 소개 정보를 불러오는 동안 보여 줄 뼈대 화면.
 * 실제 소개 영역과 같은 자리에 회색 막대를 그려서, 내용이 들어올 때 화면이 덜 출렁이게 합니다.
 */
export function HeroSkeleton() {
  return (
    <section className="hero" aria-busy="true" aria-label="소개 정보를 불러오는 중">
      <div className="hero-text">
        <span className="skeleton skeleton--eyebrow" />
        <span className="skeleton skeleton--title" />
        <span className="skeleton skeleton--title skeleton--short" />
        <div className="skeleton-lines">
          <span className="skeleton skeleton--line" />
          <span className="skeleton skeleton--line" />
          <span className="skeleton skeleton--line skeleton--short" />
        </div>
        <div className="links">
          <span className="skeleton skeleton--button" />
          <span className="skeleton skeleton--button" />
        </div>
      </div>
      <div className="hero-media-frame" aria-hidden="true">
        <span className="hero-media skeleton skeleton--image" />
      </div>
    </section>
  )
}
