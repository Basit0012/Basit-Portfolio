import { canBook } from './calls'
import { links } from './data'
import { CallIcon, FileIcon, GithubIcon, LinkedinIcon, MailIcon, XIcon, YoutubeIcon } from './icons'
import { useCall } from './parts'
import { usePopup } from './popup'

/** An address without its https. Small phones show only my name at the end of it. */
const short = (href: string) => {
  const [, site, me] = /^https:\/\/(?:www\.)?(.*\/)([^/]+)\/?$/.exec(href)!
  return <><i>{site}</i>{me}</>
}
const ways = [
  { name: 'Email', icon: <MailIcon />, href: `mailto:${links.email}?subject=Internship`, shown: links.email },
  { name: 'GitHub', icon: <GithubIcon />, href: links.github, shown: short(links.github) },
  { name: 'LinkedIn', icon: <LinkedinIcon />, href: links.linkedin, shown: short(links.linkedin) },
  { name: 'X', icon: <XIcon />, href: links.x, shown: short(links.x) },
  { name: 'YouTube', icon: <YoutubeIcon />, href: links.youtube, shown: short(links.youtube) },
  ...(links.resume ? [{ name: 'Résumé', icon: <FileIcon />, href: links.resume, shown: 'PDF' }] : []),
]

/** "Open to internships". Point at it, tap it or press Enter, and a card with every way to reach me opens above it. */
export function Talk() {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const pointed = useRef(false)
  const timer = useRef(0)

  const point = (inside: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    pointed.current = inside
    clearTimeout(timer.current)
    // The short wait lets the pointer cross to the card, or only pass by
    timer.current = window.setTimeout(() => setOpen(inside), inside ? 60 : 220)
  }

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!open) return
    const press = (e: PointerEvent) => {
      if (!box.current!.contains(e.target as Node)) setOpen(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (box.current!.contains(document.activeElement)) button.current!.focus()
      setOpen(false)
    }
    addEventListener('pointerdown', press)
    addEventListener('keydown', key)
    return () => {
      removeEventListener('pointerdown', press)
      removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <div
      ref={box}
      className={`talk${open ? ' is-open' : ''}`}
      onPointerEnter={point(true)}
      onPointerLeave={point(false)}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && !pointed.current && setOpen(false)}
    >
      <button ref={button} type="button" className="open" aria-expanded={open} aria-controls="talk" onClick={() => setOpen(pointed.current || !open)}>
        <span>Open to internships</span>
      </button>
      <div className="talk-card" id="talk" role="group" aria-label="Ways to reach me">
        <b>Go on, say hi</b>
        <p>I finish my degree in May 2027. Smart teams won’t wait that long.</p>
        <ul>
          {ways.map((w) => (
            <li key={w.name}>
              <a href={w.href} {...(!w.href.startsWith('mailto:') && { target: '_blank', rel: 'noreferrer' })}>
                {w.icon}<span>{w.name}</span><span className="talk-where">{w.shown}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
