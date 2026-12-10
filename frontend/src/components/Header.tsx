interface Props {
  showGitHub: boolean
  showContact: boolean
}

export function Header({ showGitHub, showContact }: Props) {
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
          {showContact && <a href="#contact">Contact</a>}
        </nav>
      </div>
    </header>
  )
}
