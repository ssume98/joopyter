interface Props {
  showGitHub: boolean
}

export function Header({ showGitHub }: Props) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="logo" href="/">
          joopyter
        </a>
        <nav className="nav">
          <a href="#stack">Stack</a>
          <a href="#projects">Projects</a>
          {showGitHub && <a href="#github">GitHub</a>}
        </nav>
      </div>
    </header>
  )
}
