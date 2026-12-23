/** period 문구에서 역할 배지를 뽑습니다. 예) "… · 6인 팀장" → 팀장 */
export function roleBadge(period: string): string | null {
  if (period.includes('팀장')) return '팀장'
  if (period.includes('팀원')) return '팀원'
  if (period.includes('개인')) return '개인'
  return null
}

/** 카드에서 역할은 제목 옆에 따로 표시합니다. */
export function periodLabel(period: string) {
  return period.replace(/(\d+인) (팀장|팀원)$/, '$1\u00a0팀').replace(/ · 개인$/, '')
}
