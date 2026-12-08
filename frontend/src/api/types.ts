// 백엔드 응답 타입. backend 의 ProfileResponse / GitHubRepoResponse 와 모양을 맞춥니다.

export interface StackGroup {
  category: string
  items: string[]
}

export interface Project {
  name: string
  period: string
  summary: string
  tech: string[]
  url: string | null
}

export interface Profile {
  name: string
  headline: string
  intro: string
  email: string | null
  githubUrl: string | null
  stacks: StackGroup[]
  projects: Project[]
}

export interface GitHubRepo {
  name: string
  description: string | null
  language: string | null
  url: string
  stars: number
  /** ISO-8601 (예: 2026-12-08T00:00:00Z) */
  pushedAt: string | null
}
