import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'
const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

/** 직접 고른 값이 있으면 그것, 없으면 기기 설정 */
function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme
  if (chosen === 'light' || chosen === 'dark') return chosen
  return darkQuery().matches ? 'dark' : 'light'
}

/**
 * 밝은 / 어두운 화면 전환.
 * - 처음에는 기기 설정을 따르고, 버튼으로 바꾸면 그 선택을 기억합니다 (localStorage).
 * - 새로고침 때 깜빡이지 않도록 저장된 값은 index.html 의 작은 스크립트가 먼저 적용합니다.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(currentTheme)

  // 직접 고른 적이 없으면, 기기 설정이 바뀔 때 따라 바뀝니다
  useEffect(() => {
    const query = darkQuery()
    const onChange = () => setTheme(currentTheme())
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // 저장이 막힌 환경(사생활 보호 모드 등)에서는 이번 방문에만 적용됩니다
    }
    setTheme(next)
  }

  return { theme, toggle }
}
