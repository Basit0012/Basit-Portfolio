import { useRef, type CSSProperties, type FocusEvent, type ReactNode } from 'react'
import { travelTo } from './hooks'

/**
 * A row of cards you ride through by scrolling down: the page holds still, the cards slide sideways, then the page carries on.
 * The movement is plain CSS tied to the scroll position, so no script runs while it moves. On phones it is a row to swipe,
 * and with less motion it is a normal grid.
 */
export function Ride({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)

  // With the Tab key: scroll the page to where the card being visited is in view
  const follow = (e: FocusEvent) => {
    const el = box.current!
    const card = (e.target as Element).closest('li')
    const room = el.offsetHeight - innerHeight
    if (!card || room <= 0 || !e.target.matches(':focus-visible')) return
    const { left, right } = card.getBoundingClientRect()
    if (left >= 0 && right <= innerWidth) return
    const first = track.current!.firstElementChild as HTMLElement
    travelTo(scrollY + el.getBoundingClientRect().top + Math.max(0, Math.min(room, (card as HTMLElement).offsetLeft - first.offsetLeft)))
  }

  return (
    <div className="ride" ref={box} style={{ '--n': count } as CSSProperties}>
      <div className="ride-hold">
        <div className="ride-head">
          <h2>{title}</h2>
          <a href="#all-projects">All projects</a>
        </div>
        <ul className="project-cards" ref={track} onFocus={follow}>{children}</ul>
        <div className="ride-line" aria-hidden="true"><i /></div>
      </div>
    </div>
  )
}
