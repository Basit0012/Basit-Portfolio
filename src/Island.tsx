import { useEffect, useRef, useState } from 'react'
import { canBook } from './calls'
import { warmCurtain } from './curtain'
import { links } from './data'
import { useTheme } from './hooks'
import { MoonIcon, SoundOffIcon, SoundOnIcon, SunIcon } from './icons'
import { useCall } from './parts'
import { usePath } from './route'
import { useBrowserLayout } from './screen'
import { useSounds } from './sound'

const sections = ['projects', 'games', 'blender', 'about']
const title = (id: string) => id[0].toUpperCase() + id.slice(1)

/** The yellow button: book a call, or email me until the calendar is connected. */
function Reach({ done }: { done?: () => void }) {
  const call = useCall()
  return canBook
    ? <button type="button" className="island-cta" onClick={() => { done?.(); call() }}>Book a call</button>
    : <a className="island-cta" href={`mailto:${links.email}`} onClick={done}>Email me</a>
}

/**
 * The floating menu. The highlight rests on the page being read and slides to any link you point at.
 * On a phone it is a small pill, and the links open in a panel below it.
 */
export function Island() {
  const path = usePath()
  const current = sections.find((id) => path.split('/')[1] === id) ?? ''
  const toggle = useTheme()
  const sound = useSounds()
  const [open, setOpen] = useState(false)
  const [near, setNear] = useState('')
  const lit = near || current
  const island = useRef<HTMLElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLSpanElement>(null)

  // Slide the highlight to the link being pointed at, or back to the page being read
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

  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !island.current?.contains(e.target as Node) && setOpen(false)
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      island.current?.querySelector<HTMLElement>('.island-menu')?.focus()
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  const here = title(current || 'menu')
  return (
    <header ref={island} className={open ? 'island is-open' : 'island'} onPointerEnter={warmCurtain} onFocus={warmCurtain}>
      <a className="island-me" href="/" aria-label="Basit, home page" onClick={() => setOpen(false)}>
        <img className="island-face" src="/media/me-small.webp" alt="" width="136" height="136" />
        <b>Basit</b>
      </a>
      <button type="button" className="island-menu" aria-expanded={open} aria-controls="menu" aria-label={current ? `Menu, now at ${here}` : 'Menu'} onClick={() => setOpen(!open)}>
        <span className="island-here">{here}</span><span className="island-bars"><i /><i /></span>
      </button>
      <nav id="menu" aria-label="Main">
        <div ref={list}>
          <span ref={marker} className="island-marker" />
          {sections.map((id) => (
            <a
              key={id}
              href={`/${id}`}
              className={lit === id ? 'is-lit' : undefined}
              aria-current={path === `/${id}` ? 'page' : current === id ? 'true' : undefined}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(id)}
              onPointerLeave={() => setNear('')}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setNear(id)}
              onBlur={() => setNear('')}
              onClick={() => setOpen(false)}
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
