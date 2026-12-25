import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import { Big } from './Big'
import { links, type Colour } from './data'
import { FileIcon, GithubIcon, LinkedinIcon, MailIcon, XIcon } from './icons'

export const Out = ({ href, children, label, className }: { href: string; children: ReactNode; label?: string; className?: string }) => (
  <a href={href} target="_blank" rel="noreferrer" aria-label={label} className={className}>
    {children}
  </a>
)

/** What the dialog plays: a file from this site, or a YouTube video. */
export type Watch = { name: string; video?: string; youtube?: string }
export const WatchContext = createContext<(w: Watch) => void>(() => {})
export const useWatch = () => useContext(WatchContext)

/** Opens the calendar to book a call with me. */
export const CallContext = createContext<() => void>(() => {})
export const useCall = () => useContext(CallContext)

/** A word ringed in red pen. The ring draws itself once the page opens. */
export const Circled = ({ children }: { children: ReactNode }) => (
  <span className="circled">
    {children}
    <svg viewBox="0 0 126 38" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" d="M88 6.4C66 2.2 3 2.4 3 19.4 3 31.4 32 36 64 35.8 98 35.6 123 30.4 123 19 123 7.2 88 1 48 2.6" />
    </svg>
  </span>
)

/** A page's title in very large letters, which come up one after another when the page opens. */
export function Title({ children, className }: { children: string; className?: string }) {
  let n = 0
  return (
    <h1 className={className ? `title ${className}` : 'title'} tabIndex={-1} aria-label={children}>
      {children.split(' ').map((word, w) => (
        <span key={w} className="title-word" aria-hidden="true">
          {[...word].map((letter, i) => <span key={i} className="title-letter"><i style={{ '--i': n++ } as CSSProperties}>{letter}</i></span>)}
        </span>
      ))}
    </h1>
  )
}

/** The top of a section's page: a full field of its own colour, its name as wide as the page, and one sentence. */
export const Band = ({ title, count, colour, on, children }: { title: string; count?: [number, string]; colour: Colour; on?: Record<number, ReactNode>; children: ReactNode }) => (
  <header className={`band field is-${colour}`}>
    <div className="wrap">
      <Big on={on}>{title}</Big>
      <div className="band-foot">
        <p>{children}</p>
        {count && <p className="band-count"><b>{count[0]}</b>{count[1]}</p>}
      </div>
    </div>
  </header>
)

export const Contacts = () => (
  <ul className="links">
    <li><Out href={links.github}><GithubIcon />GitHub</Out></li>
    <li><Out href={links.linkedin}><LinkedinIcon />LinkedIn</Out></li>
    <li><Out href={links.x} label="@basitxek on X"><XIcon />@basitxek</Out></li>
    <li><a href={`mailto:${links.email}`}><MailIcon />{links.email}</a></li>
    {links.resume && <li><Out href={links.resume}><FileIcon />Résumé</Out></li>}
  </ul>
)
