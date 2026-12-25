import { useRef, useState } from 'react'
import { links } from './data'
import { useCurrentSection, useTheme } from './hooks'
import { MoonIcon, SoundOffIcon, SoundOnIcon, SunIcon } from './icons'
import { useBrowserLayout } from './screen'
import { useSounds } from './sound'

const sections = ['projects', 'games', 'blender', 'about']
const title = (id: string) => id[0].toUpperCase() + id.slice(1)

/**
 * The floating menu. The highlight rests on the section being read and slides to any link you point at.
 * On a phone it is a small pill, and the links open in a panel below it.
 */
export function Island() {
  const current = useCurrentSection(sections)
  const toggle = useTheme()
  const sound = useSounds()
  const [open, setOpen] = useState(false)
  const [near, setNear] = useState('')
  const lit = near || current
  const island = useRef<HTMLElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLSpanElement>(null)

  // Slide the highlight to the link being pointed at, or back to the section being read
  useBrowserLayout(() => {
    const box = list.current!
    const place = () => {
      const link = box.querySelector<HTMLElement>('.is-lit')
      const m = marker.current!
      m.style.opacity = link ? '1' : '0'
      if (link) Object.assign(m.style, { translate: `${link.offsetLeft}px ${link.offsetTop}px`, width: `${link.offsetWidth}px`, height: `${link.offsetHeight}px` })
    }
    place()
    const watch = new ResizeObserver(place)
    for (const el of [box, ...box.querySelectorAll('a')]) watch.observe(el)
    return () => watch.disconnect()
  }, [lit])

  return (
    <header ref={island} className={open ? 'island is-open' : 'island'}>
      <a className="island-me" href="#top" aria-label="Basit, back to top" onClick={() => setOpen(false)}>
        <img className="island-face" src="/media/me-small.webp" alt="" width="136" height="136" />
        <b>Basit</b>
      </a>
      <nav id="menu" aria-label="Main">
        <div ref={list}>
          <span ref={marker} className="island-marker" />
          {sections.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className={lit === id ? 'is-lit' : undefined}
              aria-current={current === id ? 'true' : undefined}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(id)}
              onPointerLeave={() => setNear('')}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setNear(id)}
              onBlur={() => setNear('')}
            >
              {title(id)}
            </a>
          ))}
        </div>
        <a className="island-cta" href={`mailto:${links.email}`} onClick={() => setOpen(false)}>Email me</a>
      </nav>
      <button type="button" className="island-round" data-sound="none" aria-pressed={sound.on} aria-label="Sound" title={sound.on ? 'Turn sound off' : 'Turn sound on'} onClick={sound.toggle}>
        {sound.on ? <SoundOnIcon /> : <SoundOffIcon />}
      </button>
      <button type="button" className="island-round theme" onClick={(e) => toggle(e.currentTarget)} aria-label="Light or dark" title="Light or dark">
        <SunIcon /><MoonIcon />
      </button>
      <a className="island-cta" href={`mailto:${links.email}`}>Email me</a>
    </header>
  )
}
