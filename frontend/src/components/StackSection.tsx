import type { CSSProperties } from 'react'
import type { StackGroup } from '../api/types'
import { toneOfCategory } from './stackTones'

interface Props {
  stacks: StackGroup[]
}

export function StackSection({ stacks }: Props) {
  if (stacks.length === 0) return null

  return (
    <section id="stack" className="section">
      <h2 className="section-title">사용 기술</h2>
      <dl className="stack-list">
        {stacks.map((group) => {
          const tone = toneOfCategory(group.category)
          return (
            <div
              className={tone ? 'stack-row stack-row--toned' : 'stack-row'}
              key={group.category}
              style={tone ? ({ '--tone': tone } as CSSProperties) : undefined}
            >
              <dt>{group.category}</dt>
              <dd>
                {group.items.map((item) => (
                  <span className="tag" key={item}>
                    {item}
                  </span>
                ))}
                {group.example && <p className="stack-example">{group.example}</p>}
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
