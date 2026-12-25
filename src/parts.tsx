import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import { links, type Colour } from './data'

export const Out = ({ href, children, label, className }: { href: string; children: ReactNode; label?: string; className?: string }) => (
  <a href={href} target="_blank" rel="noreferrer" aria-label={label} className={className}>
    {children}
  </a>
)
