import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import { links, type Colour } from './data'

export const Out = ({ href, children, label, className }: { href: string; children: ReactNode; label?: string; className?: string }) => (
  <a href={href} target="_blank" rel="noreferrer" aria-label={label} className={className}>
    {children}
  </a>
)

/** What the dialog plays: a file from this site, or a YouTube video. */
export type Watch = { name: string; video?: string; youtube?: string }
export const WatchContext = createContext<(w: Watch) => void>(() => {})
export const useWatch = () => useContext(WatchContext)
