// 백엔드의 소개와 프로젝트 상세 응답에 맞춘 타입입니다.

export interface StackGroup {
  category: string
  example?: string | null
  items: string[]
}

export interface Project {
  /** 상세 페이지 주소에 쓰는 이름 (/projects/{slug}) */
  slug: string | null
  name: string
  period: string
  summary: string
  tech: string[]
  /** 코드 저장소 (GitHub) */
  url: string | null
  /** 배포된 사이트. 없으면 null */
  demo: string | null
  /** 상세 페이지가 있으면 true */
  hasDetail?: boolean
}

/** GET /api/projects/{slug} */
export interface ProjectDetail extends Omit<Project, 'hasDetail'> {
  /** 서버가 마크다운을 바꿔 준 본문 HTML */
  contentHtml: string
}

/** 경력 · 교육 타임라인 한 칸 */
export interface Experience {
  period: string
  organization: string
  role: string
  /** 경력 / 교육 / 학력 같은 짧은 분류 */
  type: string
  details: string[]
}

export interface Credential {
  name: string
  issuer: string
  date: string
}

export interface Profile {
  name: string
  headline: string
  intro: string
  email: string | null
  githubUrl: string | null
  /** 소개 영역 오른쪽 이미지 (예: /images/profile.jpg). 없으면 null */
  imageUrl: string | null
  experiences: Experience[]
  stacks: StackGroup[]
  projects: Project[]
  certifications: Credential[]
  awards: Credential[]
}
