import { games, projects, type Game, type Project } from '../data'
import type { Github } from '../live'
import { Out, Title, useWatch } from '../parts'
import { stories } from '../work'


/** One project or game, told in full. */
export function Work({ of: w, github }: { of: Project | Game; github: Github }) {
  const { role, numbers, hard, choices, shots: [first, ...shots], missing } = stories[w.slug]

  return (
    <article>
      <header className={`sheet is-${w.colour}`}>
        <div className="wrap">
          <Title className={w.name.length > 20 ? 'is-long' : undefined}>{w.name}</Title>
          <div className="sheet-lead">
            <p>{w.what}</p>
          </div>
        </div>
      </header>

    </article>
  )
}
