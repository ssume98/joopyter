import type { StackGroup } from '../api/types'

/** 분야별 태그 색. profile.yml 의 category 이름에 들어 있는 단어로 고릅니다. */
const TONES: [RegExp, string][] = [
  [/back/i, '#3182f6'], // Backend: 파랑
  [/front/i, '#12b886'], // Frontend: 초록
  [/data ?base|db/i, '#f59f00'], // Database: 주황
  [/infra|devops|cloud/i, '#15aabf'], // Infra: 청록
  [/ai|data|ml/i, '#845ef7'], // AI: 보라
]

export function toneOfCategory(category: string): string | undefined {
  return TONES.find(([pattern]) => pattern.test(category))?.[1]
}

/** "AWS (EC2 · S3)" → "aws" 처럼 괄호 앞부분만, 소문자로 */
function baseName(item: string): string {
  return item.split(' (')[0].trim().toLowerCase()
}

/**
 * 프로젝트 기술 태그 → 색.
 * 기술 스택 항목 이름으로 시작하면 그 분야 색을 씁니다. 여러 개가 맞으면 가장 긴 이름이 이깁니다.
 *   "Spring Boot 4" → Spring Boot(Backend), "JavaScript" → JavaScript(Frontend, Java 아님),
 *   "AWS S3" → AWS(Infra), "Oracle Cloud DB" → Oracle(Database)
 * 맞는 게 없으면 undefined (기본 회색).
 */
export function createTechToneLookup(stacks: StackGroup[]): (tech: string) => string | undefined {
  const entries = stacks.flatMap((group) => {
    const tone = toneOfCategory(group.category)
    return tone ? group.items.map((item) => ({ name: baseName(item), tone })) : []
  })

  return (tech) => {
    const t = tech.toLowerCase()
    let best: { name: string; tone: string } | undefined
    for (const entry of entries) {
      // 이름 뒤가 끝이거나 공백·기호일 때만 (Java 가 JavaScript 에 걸리지 않게)
      const boundary = t.length === entry.name.length || /[\s·(/]/.test(t[entry.name.length])
      if (t.startsWith(entry.name) && boundary && (!best || entry.name.length > best.name.length)) {
        best = entry
      }
    }
    return best?.tone
  }
}
