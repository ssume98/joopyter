/** period 문구에서 역할 배지를 뽑습니다. 예) "… · 6인 팀장" → 팀장 */
export function roleBadge(period: string): string | null {
  if (period.includes('팀장')) return '팀장'
  if (period.includes('팀원')) return '팀원'
  if (period.includes('개인')) return '개인'
  return null
}
