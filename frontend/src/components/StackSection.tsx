import type { StackGroup } from '../api/types'

interface Props {
  stacks: StackGroup[]
}

export function StackSection({ stacks }: Props) {
  if (stacks.length === 0) return null

  return (
    <section id="stack" className="section">
      <h2 className="section-title">Tech Stack</h2>
      <dl className="stack-list">
        {stacks.map((group) => (
          <div className="stack-row" key={group.category}>
            <dt>{group.category}</dt>
            <dd>
              {group.items.map((item) => (
                <span className="tag" key={item}>
                  {item}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
