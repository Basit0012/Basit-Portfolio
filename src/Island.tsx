import { useRef, useState } from 'react'
import { links } from './data'

const sections = ['projects', 'games', 'blender', 'about']
const title = (id: string) => id[0].toUpperCase() + id.slice(1)

/**
 * The floating menu. The highlight rests on the section being read and slides to any link you point at.
 * On a phone it is a small pill, and the links open in a panel below it.
 */
export function Island() {
  const [open, setOpen] = useState(false)
  const island = useRef<HTMLElement>(null)
  const list = useRef<HTMLDivElement>(null)
  return (
    <header ref={island} className={open ? 'island is-open' : 'island'}>
      <a className="island-me" href="#top" aria-label="Basit, back to top" onClick={() => setOpen(false)}>
        <img className="island-face" src="/media/me-small.webp" alt="" width="136" height="136" />
        <b>Basit</b>
      </a>
      <nav id="menu" aria-label="Main">
        <div ref={list}>
          {sections.map((id) => (
            <a
              key={id}
              href={`#${id}`}
            >
              {title(id)}
            </a>
          ))}
        </div>
        <a className="island-cta" href={`mailto:${links.email}`} onClick={() => setOpen(false)}>Email me</a>
      </nav>
      <a className="island-cta" href={`mailto:${links.email}`}>Email me</a>
    </header>
  )
}
