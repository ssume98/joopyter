import { useEffect } from 'react'
import { api } from './api/client'
import { GitHubSection } from './components/GitHubSection'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { ProjectsSection } from './components/ProjectsSection'
import { StackSection } from './components/StackSection'
import { useApi } from './hooks/useApi'

const CURRENT_YEAR = new Date().getFullYear()

export default function App() {
  const profileState = useApi(api.profile)
  const profile = profileState.status === 'success' ? profileState.data : null

  useEffect(() => {
    if (profile) document.title = `${profile.name} · ${profile.headline}`
  }, [profile])

  return (
    <>
      <Header showGitHub={Boolean(profile?.githubUrl)} />

      <main className="container">
        {profileState.status === 'loading' && <p className="page-status muted">불러오는 중…</p>}

        {profileState.status === 'error' && (
          <p className="page-status muted">
            소개 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
          </p>
        )}

        {profile && (
          <>
            <Hero profile={profile} />
            <StackSection stacks={profile.stacks} />
            <ProjectsSection projects={profile.projects} />
            {profile.githubUrl && <GitHubSection githubUrl={profile.githubUrl} />}
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="container muted">© {CURRENT_YEAR} joopyter.shop</div>
      </footer>
    </>
  )
}
