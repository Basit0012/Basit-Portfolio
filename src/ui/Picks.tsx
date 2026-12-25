import { useRef, type KeyboardEvent } from 'react'
import { useBrowserLayout } from '../lib/screen'

type Pick = { id: string; name: string }

/** A row of choices with a highlight that slides to the chosen one. Arrow keys move through it. */
export function Picks<T extends Pick>({ label, all, now, onPick, onNear }: { label: string; all: readonly T[]; now: T; onPick: (next: T) => void; onNear?: (one: T) => void }) {
  const row = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLSpanElement>(null)
  useBrowserLayout(() => {
    const place = () => {
      const on = row.current?.querySelector<HTMLElement>('[aria-checked="true"]')
      if (on) Object.assign(marker.current!.style, { translate: `${on.offsetLeft}px ${on.offsetTop}px`, width: `${on.offsetWidth}px`, height: `${on.offsetHeight}px` })
    }
    place()
    const watch = new ResizeObserver(place)
    watch.observe(row.current!)
    return () => watch.disconnect()
  }, [now])

  const key = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = all[(all.indexOf(now) + step + all.length) % all.length]
    onPick(next)
    row.current?.querySelector<HTMLElement>(`[data-pick="${next.id}"]`)?.focus()
  }
  return (
    <div className="stage-picks" ref={row} role="radiogroup" aria-label={label} onKeyDown={key}>
      <span ref={marker} className="stage-marker" />
      {all.map((one) => (
        <button key={one.id} type="button" role="radio" data-pick={one.id} aria-checked={one === now} tabIndex={one === now ? 0 : -1} onClick={() => onPick(one)} onPointerEnter={() => onNear?.(one)}>
          {one.name}
        </button>
      ))}
    </div>
  )
}
