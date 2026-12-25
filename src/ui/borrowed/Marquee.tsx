// Marquee from Magic UI (MIT), with this site's own CSS instead of Tailwind: https://magicui.design/docs/components/marquee
import type { ComponentPropsWithoutRef, CSSProperties } from 'react'

interface MarqueeProps extends ComponentPropsWithoutRef<'div'> {
  reverse?: boolean
  /** How often the content is repeated, so the row never runs out. */
  repeat?: number
  /** Seconds for one round. */
  seconds?: number
}

export function Marquee({ className = '', reverse = false, repeat = 2, seconds = 40, children, ...props }: MarqueeProps) {
  return (
    <div {...props} className={`marquee${reverse ? ' is-reverse' : ''} ${className}`} style={{ '--duration': `${seconds}s` } as CSSProperties}>
      {Array.from({ length: repeat }, (_, i) => <div key={i} aria-hidden={i > 0 || undefined}>{children}</div>)}
    </div>
  )
}
