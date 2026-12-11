import { useTheme } from '../hooks/useTheme'

interface Props {
  showExperience: boolean
  showGitHub: boolean
  showContact: boolean
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

export function Header({ showExperience, showGitHub, showContact }: Props) {
  const { theme, toggle } = useTheme()
  const label = theme === 'dark' ? '밝은 화면으로 바꾸기' : '어두운 화면으로 바꾸기'

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="logo" href="/">
          Joopyter
        </a>
        <div className="header-right">
          <nav className="nav">
            {showExperience && <a href="/#experience">Experience</a>}
            <a href="/#stack">Stack</a>
            <a href="/#projects">Projects</a>
            {showGitHub && <a href="/#github">GitHub</a>}
            {showContact && <a href="/#contact">Contact</a>}
          </nav>
          <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </div>
    </header>
  )
}
