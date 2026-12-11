import { useEffect } from 'react'
import { api } from '../api/client'
import { ContactSection } from '../components/ContactSection'
import { CredentialsSection } from '../components/CredentialsSection'
import { ExperienceSection } from '../components/ExperienceSection'
import { GitHubSection } from '../components/GitHubSection'
import { Header } from '../components/Header'
import { Hero } from '../components/Hero'
import { HeroSkeleton } from '../components/HeroSkeleton'
import { ProjectsSection } from '../components/ProjectsSection'
import { StackSection } from '../components/StackSection'
import { useApi } from '../hooks/useApi'
import { useReveal } from '../hooks/useReveal'

/** 메인 화면 (/) */
export function HomePage() {
  const profileState = useApi(api.profile)
  const profile = profileState.status === 'success' ? profileState.data : null

  useEffect(() => {
    if (profile) document.title = `${profile.name} · ${profile.headline}`
  }, [profile])

  useReveal(profile !== null)

  // 다른 페이지에서 /#projects 처럼 들어오면, 내용이 그려진 뒤에 그 위치로 이동
  useEffect(() => {
    if (!profile || !window.location.hash) return
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
    target?.scrollIntoView()
  }, [profile])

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

    </>
  )
}
