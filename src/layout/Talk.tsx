import { canBook } from './calls'
import { cvs, links } from '../content/data'
import { CallIcon, FileIcon, GithubIcon, LinkedinIcon, MailIcon, XIcon, YoutubeIcon } from '../ui/icons'
import { useCall } from '../ui/parts'
import { usePopup } from '../lib/popup'

/** An address without its https. Small phones show only my name at the end of it. */
const short = (href: string) => {
  const [, site, me] = /^https:\/\/(?:www\.)?(.*\/)([^/]+)\/?$/.exec(href)!
  return <><i>{site}</i>{me}</>
}
const ways = [
  { name: 'Email', icon: <MailIcon />, href: `mailto:${links.email}?subject=${encodeURIComponent('Let’s work together')}`, shown: links.email },
  { name: 'GitHub', icon: <GithubIcon />, href: links.github, shown: short(links.github) },
  { name: 'LinkedIn', icon: <LinkedinIcon />, href: links.linkedin, shown: short(links.linkedin) },
  { name: 'X', icon: <XIcon />, href: links.x, shown: short(links.x) },
  { name: 'YouTube', icon: <YoutubeIcon />, href: links.youtube, shown: short(links.youtube) },
  ...cvs.map((c) => ({ name: c.name, icon: <FileIcon />, href: c.href, shown: 'One page, PDF' })),
]

/** "Open to internships and freelance work". Point at it, tap it or press Enter, and a card with every way to reach me opens above it. */
export function Talk() {
  const { open, close, around, button } = usePopup()
  const call = useCall()
  return (
    <div className={`talk${open ? ' is-open' : ''}`} {...around}>
      <button {...button} className="open" aria-controls="talk"><span>Open to internships and freelance work</span></button>
      <div className="talk-card" id="talk" role="group" aria-label="Ways to reach me">
        <div className="talk-top">
          <b>Go on, say hi</b>
          {canBook && <button type="button" onClick={() => { close(); call() }}><CallIcon />Book a call</button>}
        </div>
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
