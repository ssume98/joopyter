import type { GitHubRepo, Profile, ProjectDetail } from './types'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    headers: { Accept: 'application/json' },
    signal,
  })
  if (!response.ok) {
    throw new ApiError(response.status, `${path} 요청 실패 (${response.status})`)
  }
  return (await response.json()) as T
}

export const api = {
  profile: (signal?: AbortSignal) => getJson<Profile>('/api/profile', signal),
  githubRepos: (signal?: AbortSignal) => getJson<GitHubRepo[]>('/api/github/repos', signal),
  project: (slug: string, signal?: AbortSignal) =>
    getJson<ProjectDetail>(`/api/projects/${encodeURIComponent(slug)}`, signal),
}
