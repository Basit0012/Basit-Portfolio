import type { AnimationController } from '@formkit/auto-animate'
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Clip } from '../ui/Clip'
import { extra, games, more, projects, repo, type Colour, type Game, type Project } from '../content/data'
import { BEAT, Flow, turns, type FlowChart } from './Flow'
import { PlayIcon, SoundOffIcon, SoundOnIcon } from '../ui/icons'
import type { Repo } from '../lib/live'
import { Picks } from '../ui/Picks'
import { navigate } from '../lib/route'
import { useBrowserLayout, useNear, wantsLess } from '../lib/screen'
import { hushTune, playTune, useSoundSwitch } from '../lib/sound'

type Entry = { name: string; kind: string; what: string; made: string; colour: Colour; chart?: FlowChart; game?: Game; code?: string; live?: string; page?: string }

/** How long the lines take to find their new places, in milliseconds. */
const MOVE = 380

const line = (p: Project): Entry => ({ ...p, made: p.tech.join(', '), page: `/projects/${p.slug}` })
const entries: Entry[] = [
  ...projects.map(line),
  ...games.map((g) => ({ name: g.name, kind: 'Game', what: g.what, made: g.tech.join(', '), colour: g.colour, game: g, code: g.code, page: `/games/${g.slug}` })),
  ...extra.map(line),
  ...more,
]

const groups = [
  { id: 'all', name: 'All', has: /./ },
  { id: 'web', name: 'Web', has: /^Web/ },
  { id: 'ai', name: 'AI', has: /AI/ },
  { id: 'games', name: 'Games', has: /^Game/ },
] as const
type Group = (typeof groups)[number]

/** Everything I have made, one line each. Point at a line, or tap it, and it plays. Click it to open its page. */
export function ProjectList({ fresh, onWatch }: { fresh: Repo[]; onWatch: (g: Game) => void }) {
  const all: Entry[] = [
    ...fresh.map((r) => ({ name: r.name.replace(/[-_]+/g, ' '), kind: 'New', what: r.about, made: r.language, colour: 'blue' as const, code: repo(r.name) })),
    ...entries,
  ]
  const [group, setGroup] = useState<Group>(groups[0])
  const lines = all.filter((e) => group.has.test(e.kind))
  const [open, setOpen] = useState<string | null>(entries[0].name)
  const list = useRef<HTMLOListElement>(null)
  const held = useRef<{ row: HTMLElement; top: number } | null>(null)
  const sound = useSoundSwitch()
  const id = useId()

  const show = useCallback((entry: Entry | null, key: number, hovering: boolean) => {
    setOpen(entry?.name ?? null)
    if (entry) playTune({ steps: entry.chart ? Math.max(...turns(entry.chart).values()) + 1 : 0, beat: BEAT, key, hovering })
    else hushTune()
  }, [])
  useEffect(() => hushTune, [])

  // AutoAnimate moves the lines to their new places when a group is picked
  const [head, near] = useNear<HTMLDivElement>()
  const moving = useRef<Promise<AnimationController>>(undefined)
  useEffect(() => {
    if (!near || wantsLess()) return
    moving.current = import('@formkit/auto-animate').then(({ default: autoAnimate }) => {
      const c = autoAnimate(list.current!, { duration: MOVE, easing: 'cubic-bezier(.2, .8, .2, 1)' })
      c.disable() // only while a group is being picked: opening a line has its own movement
      return c
    })
    return () => void moving.current?.then((c) => c.destroy?.())
  }, [near])
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const pick = async (next: Group) => {
    if (next === group) return
    clearTimeout(timer.current)
    const c = await moving.current
    c?.enable()
    // AutoAnimate only learns where the page is from a scroll event, and thinks it is at the top until it hears one
    if (c) dispatchEvent(new Event('scroll'))
    // The preview waits until its line has arrived
    setOpen(null)
    setGroup(next)
    timer.current = window.setTimeout(() => {
      c?.disable()
      if (!stacked()) setOpen(all.find((e) => next.has.test(e.kind))?.name ?? null)
    }, c ? MOVE + 40 : 0)
  }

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
      <div className="list-head" ref={head}>
        <h2>Everything <span>{lines.length}</span></h2>
        <Picks label="Show" all={groups} now={group} onPick={(next) => void pick(next)} />
        <button type="button" className="list-sound" data-sound="none" aria-pressed={sound.on} onClick={sound.toggle}>
          {sound.on ? <SoundOnIcon /> : <SoundOffIcon />}{sound.on ? 'Sound is on' : 'Play with sound'}
        </button>
      </div>
      <ol className="list" ref={list} onPointerLeave={hushTune}>
        {lines.map((e, i) => {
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
                  if (on && !fold && e.page) return navigate(e.page)
                  if (fold) held.current = { row: c.currentTarget, top: c.currentTarget.getBoundingClientRect().top }
                  show(fold && on ? null : e, i, false)
                }}
              >
                <span className="list-no" aria-hidden="true">{i + 1}</span><b>{e.name}</b><span>{e.kind}</span><span>{e.made}</span>
              </button>
              {on && <Preview id={id} entry={e} onWatch={onWatch} />}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function Preview({ id, entry: e, onWatch }: { id: string; entry: Entry; onWatch: (g: Game) => void }) {
  const box = useRef<HTMLDivElement>(null)
  // Beside the list: level with its line, but never past the end of the list
  useBrowserLayout(() => {
    const el = box.current!
    const list = el.closest('ol')!
    const place = () => el.style.setProperty('--top', `${Math.max(0, Math.min(el.parentElement!.offsetTop - 24, list.offsetHeight - el.offsetHeight))}px`)
    place()
    const watch = new ResizeObserver(place)
    watch.observe(el)
    watch.observe(list) // the lines move when the window or a font changes
    return () => watch.disconnect()
  }, [])
  const g = e.game
  return (
    <div ref={box} id={id} className={`preview${g ? ' is-game' : ''}`}>
      {g && (
        <div className="shot">
          {g.image && <img src={g.image} alt={g.alt} width="1200" height="750" />}
          {g.clip && <Clip src={g.clip} />}
        </div>
      )}
      <div className="preview-body">
        {e.chart && <Flow chart={e.chart} />}
        <p>{e.what}</p>
        <p className="card-links">
          {e.page && <a href={e.page} aria-label={`${e.name}, the case study`}>Case study</a>}
          {g?.video && <button type="button" onClick={() => onWatch(g)}><PlayIcon /> Watch</button>}
          {e.live && <a href={e.live} target="_blank" rel="noreferrer" aria-label={`${e.name} website`}>Website</a>}
          {e.code && <a href={e.code} target="_blank" rel="noreferrer" aria-label={`${e.name} code`}>Code</a>}
        </p>
      </div>
    </div>
  )
}
