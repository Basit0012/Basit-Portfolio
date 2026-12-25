import { useCallback, useId, useRef, useState, type CSSProperties } from 'react'
import { games, more, projects, repo, type Colour, type Game } from './data'
import { type FlowChart } from './Flow'
import type { Repo } from './live'
import { useBrowserLayout } from './screen'
import { hushTune } from './sound'

type Entry = { name: string; kind: string; what: string; made: string; colour: Colour; chart?: FlowChart; game?: Game; code?: string; live?: string }

const gameColours: Colour[] = ['yellow', 'orange', 'blue', 'green']
const entries: Entry[] = [
  ...projects.map((p) => ({ ...p, made: p.tech.join(', ') })),
  ...games.map((g, i) => ({ name: g.name, kind: 'Game', what: g.what, made: g.tech.join(', '), colour: gameColours[i % 4], game: g, code: g.code })),
  ...more,
]

/** Everything I have made, one line each. Point at a line, or tap it, and it plays. */
export function ProjectList({ fresh, onWatch }: { fresh: Repo[]; onWatch: (g: Game) => void }) {
  const all: Entry[] = [
    ...fresh.map((r) => ({ name: r.name.replace(/[-_]+/g, ' '), kind: 'New', what: r.about, made: r.language, colour: 'blue' as const, code: repo(r.name) })),
    ...entries,
  ]
  const [open, setOpen] = useState<string | null>(entries[0].name)
  const list = useRef<HTMLOListElement>(null)
  const held = useRef<{ row: HTMLElement; top: number } | null>(null)
  const id = useId()

  const show = useCallback((entry: Entry | null, key: number, hovering: boolean) => {
    setOpen(entry?.name ?? null)
  }, [])

  // On a phone the preview opens under its line. Keep that line where the finger is while the one above it closes.
  const stacked = () => getComputedStyle(list.current!).getPropertyValue('--stacked').trim() === '1'
  useBrowserLayout(() => {
    if (!held.current) return
    const { row, top } = held.current
    held.current = null
    scrollBy({ top: row.getBoundingClientRect().top - top, behavior: 'instant' })
  }, [open])

  return (
    <section id="all-projects">
      <div className="list-head">
        <h2>All projects <span>{all.length}</span></h2>
      </div>
      <ol className="list" ref={list} onPointerLeave={hushTune}>
        {all.map((e, i) => {
          const on = e.name === open
          return (
            <li key={e.name} className={`is-${e.colour}${on ? ' is-open' : ''}`} style={{ '--row': i } as CSSProperties}>
              <button
                type="button"
                data-sound="none"
                aria-expanded={on}
                aria-controls={on ? id : undefined}
                onPointerEnter={(p) => p.pointerType === 'mouse' && !on && !stacked() && show(e, i, true)}
                onFocus={(f) => !on && !stacked() && f.currentTarget.matches(':focus-visible') && show(e, i, false)}
                onClick={(c) => {
                  const fold = stacked()
                  if (fold) held.current = { row: c.currentTarget, top: c.currentTarget.getBoundingClientRect().top }
                  show(fold && on ? null : e, i, false)
                }}
              >
                <span className="list-no" aria-hidden="true">{i + 1}</span><b>{e.name}</b><span>{e.kind}</span><span>{e.made}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
