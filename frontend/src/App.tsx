import { useEffect } from 'react'
import { api } from './api/client'
import { ContactSection } from './components/ContactSection'
import { CredentialsSection } from './components/CredentialsSection'
import { ExperienceSection } from './components/ExperienceSection'
import { GitHubSection } from './components/GitHubSection'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { HeroSkeleton } from './components/HeroSkeleton'
import { ProjectsSection } from './components/ProjectsSection'
import { StackSection } from './components/StackSection'
import { useApi } from './hooks/useApi'
import { useReveal } from './hooks/useReveal'

const CURRENT_YEAR = new Date().getFullYear()

export default function App() {
  const profileState = useApi(api.profile)
  const profile = profileState.status === 'success' ? profileState.data : null

  useEffect(() => {
    if (profile) document.title = `${profile.name} · ${profile.headline}`
  }, [profile])

  useReveal(profile !== null)

  return (
    <>
      <Header
        showExperience={Boolean(profile?.experiences?.length)}
        showGitHub={Boolean(profile?.githubUrl)}
        showContact={Boolean(profile?.email)}
      />

      <main className="container">
        {profileState.status === 'loading' && <HeroSkeleton />}

        {profileState.status === 'error' && (
          <p className="page-status muted">
            소개 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
          </p>
        )}

        {profile && (
          <>
            <Hero profile={profile} />
            <ExperienceSection experiences={profile.experiences} />
            <StackSection stacks={profile.stacks} />
            <ProjectsSection projects={profile.projects} stacks={profile.stacks} />
            {profile.githubUrl && <GitHubSection githubUrl={profile.githubUrl} />}
            <CredentialsSection certifications={profile.certifications} awards={profile.awards} />
            <ContactSection email={profile.email} githubUrl={profile.githubUrl} />
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="container muted">© {CURRENT_YEAR} joopyter.shop</div>
      </footer>
    </>
  )
}
