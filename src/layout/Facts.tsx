import { useEffect, useState, type ReactNode } from 'react'
import { cvs, links } from '../content/data'
import { FileIcon, GithubIcon, LinkedinIcon, MailIcon, XIcon, YoutubeIcon } from '../ui/icons'
import { Out } from '../ui/parts'
import { usePopup } from '../lib/popup'
import { onlyFiles } from '../lib/live'
import { useTraffic } from '../lib/visitors'

/** Labelled lines with a thin rule above each. */
export const Facts = ({ children, className = '' }: { children: ReactNode; className?: string }) => <dl className={`facts ${className}`}>{children}</dl>
export const Fact = ({ name, children, className }: { name: string; children: ReactNode; className?: string }) => <div className={className}><dt>{name}</dt><dd>{children}</dd></div>

const accounts = [
  { name: 'GitHub', icon: <GithubIcon />, href: links.github },
  { name: 'LinkedIn', icon: <LinkedinIcon />, href: links.linkedin },
  { name: '@basitxek', says: '@basitxek on X', icon: <XIcon />, href: links.x },
  { name: 'YouTube', icon: <YoutubeIcon />, href: links.youtube },
]
/** Every account, and my CVs. */
export const Accounts = () => (
  <ul className="links">
    {[...accounts, ...cvs.map((c) => ({ ...c, icon: <FileIcon />, says: undefined }))].map((a) => <li key={a.name}><Out href={a.href} label={a.says}>{a.icon}{a.name}</Out></li>)}
  </ul>
)
/** The accounts and email, as icons only. */
export const Icons = () => (
  <ul className="icon-links">
    {[{ name: 'Email me', icon: <MailIcon />, href: `mailto:${links.email}`, says: '' }, ...accounts].map((a) => (
      <li key={a.name}><a href={a.href} aria-label={a.says || a.name} title={a.says || a.name} {...(!a.href.startsWith('mailto:') && { target: '_blank', rel: 'noreferrer' })}>{a.icon}</a></li>
    ))}
  </ul>
)

/** What time it is where I am. The built page has none, so it fills in once the page is open. */
export function Clock({ says }: { says?: boolean }) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const timer = setInterval(() => setNow(new Date()), 20_000)
    return () => clearInterval(timer)
  }, [])
  if (!now) return <>Hyderabad</>
  const time = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })
  const hour = Number(time.slice(0, 2))
  if (!says) return <>Hyderabad, where it’s {time}</>
  return <>Hyderabad, {time}. {hour >= 1 && hour < 7 ? 'I’m asleep. The website isn’t.' : 'Good time to write.'}</>
}

const say = (n: number) => n.toLocaleString('en-IN')

/** Which visitor you are, and how many people are here. Stays blank until there is a real number to show. */
export function Visitors() {
  const t = useTraffic()
  const { open, around, button } = usePopup()
  if (onlyFiles) return null
  if (!t) return <div className="is-waiting" aria-hidden="true"><dt>Visitors</dt><dd>&nbsp;</dd></div>
  return (
    <div>
      <dt>Visitors</dt>
      <dd>
        <div className={`talk${open ? ' is-open' : ''}`} {...around}>
          <button {...button} className="open" aria-controls="visitors"><span>You’re #{say(t.you)} · {say(t.here)} here now</span></button>
          <div className="talk-card visit-card" id="visitors" role="group" aria-label="Visitors">
            <p>{t.here === 1 ? 'Just you right now. Private viewing.' : `${say(t.here)} people here right now`}</p>
            <dl>
              <div><dt>You</dt><dd>#{say(t.you)}</dd></div>
              <div><dt>Visitors</dt><dd>{say(t.people)}</dd></div>
              <div><dt>Page opens</dt><dd>{say(t.views)}</dd></div>
            </dl>
          </div>
        </div>
      </dd>
    </div>
  )
}
