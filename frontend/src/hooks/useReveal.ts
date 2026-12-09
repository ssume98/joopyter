import { useEffect } from 'react'

/**
 * 스크롤해서 화면에 들어온 섹션(.section)을 살짝 떠오르며 나타나게 합니다.
 *
 * - <html> 에 "reveal-ready" 를 붙인 뒤에만 숨기므로, JS 가 꺼져 있거나 오류가 나도 내용은 그대로 보입니다.
 * - 운영체제에서 "애니메이션 줄이기"를 켠 사용자에게는 효과를 쓰지 않습니다.
 * - ready 가 true 가 되는 시점(섹션이 그려진 뒤)에 한 번 실행합니다.
 */
export function useReveal(ready: boolean) {
  useEffect(() => {
    if (!ready) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return

    const root = document.documentElement
    root.classList.add('reveal-ready')

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target) // 한 번 나타나면 끝
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )

    document.querySelectorAll('.section').forEach((el) => observer.observe(el))

    return () => {
      observer.disconnect()
      root.classList.remove('reveal-ready')
    }
  }, [ready])
}
