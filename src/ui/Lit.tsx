import { useEffect } from 'react'
import { noGraphicsCard, useNear, wantsLess } from '../lib/screen'

/** A paragraph that lights up word by word as you scroll through it. */
export function Lit({ children, className }: { children: string; className?: string }) {
  const [ref, near] = useNear<HTMLParagraphElement>()
  useEffect(() => {
    if (!near || wantsLess() || noGraphicsCard()) return
    let stop: (() => void) | undefined
    let gone = false
    void import('./light').then((m) => {
      // Someone already reading it keeps it as it is
      if (!gone && ref.current!.getBoundingClientRect().top > innerHeight * 0.8) stop = m.light(ref.current!)
    })
    return () => {
      gone = true
      stop?.()
    }
  }, [near, ref])
  return <p ref={ref} className={className}>{children}</p>
}
