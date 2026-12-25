import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from 'react'
import type { Github } from '../lib/live'
import { useArrival, useNear, wantsLess } from '../lib/screen'

const Sliding = lazy(() => import('../ui/borrowed/SlidingNumber'))

const STEP = 13
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })

/** A number whose digits roll into place when it is first scrolled to, and again when GitHub sends a newer one. */
export function Count({ to }: { to: number }) {
  const says = to.toLocaleString('en-IN')
  const [near, close] = useNear<HTMLSpanElement>()
  const [rolling, setRolling] = useState(false)
  const box = useArrival<HTMLElement>(() => setRolling(true))
  const still = <span suppressHydrationWarning>{says}</span>
  // Loaded early, so the digits are ready by the time they are wanted
  useEffect(() => void (close && !wantsLess() && import('../ui/borrowed/SlidingNumber')), [close])
  return (
    <b ref={box}>
      <span ref={near} className={rolling ? 'unseen' : undefined}>{still}</span>
      {rolling && <Suspense fallback={<span aria-hidden="true">{says}</span>}><Sliding value={says} /></Suspense>}
    </b>
  )
}

/** The GitHub contribution graph: one square a day, one column a week. Press a day and a wave runs out from it. */
export function Contributions({ days, total }: Pick<Github, 'days' | 'total'>) {
  const wave = useRef<typeof import('./wave')>(undefined)
  const offset = new Date(days[0][0]).getUTCDay()
  const column = (i: number) => Math.floor((i + offset) / 7)
  const squares = () => [...box.current!.querySelectorAll('rect')].map((el, i): [SVGElement, number, number] => [el, column(i), (i + offset) % 7])

  const [near, close] = useNear<HTMLSpanElement>()
  useEffect(() => {
    if (close && !wantsLess()) void import('./wave').then((m) => (wave.current = m))
  }, [close])
  const box = useArrival<HTMLDivElement>(() => wave.current?.arrive(squares()))
  const press = (e: MouseEvent) => {
    const all = squares()
    const from = all.findIndex(([el]) => el === e.target)
    if (from >= 0) wave.current?.ripple(all, from)
  }

  const started = useRef(false)
  // On a phone the year is wider than the screen, so start at today
  useEffect(() => {
    if (started.current) return
    started.current = true
    box.current!.scrollLeft = box.current!.scrollWidth
  }, [box])

  const weeks = column(days.length - 1) + 1
  const months = days.flatMap(([date], i) => (date.endsWith('-01') && column(i) < weeks - 2 ? [[month.format(new Date(date)), column(i)] as const] : []))
  return (
    <>
      <span ref={near} />
      <div className="graph" ref={box} tabIndex={0} role="group" aria-label="GitHub contributions by day">
        <svg width={weeks * STEP - 3} height={7 * STEP + 17} viewBox={`0 0 ${weeks * STEP - 3} ${7 * STEP + 17}`} role="img" aria-label={`${total} contributions in the last year`} onClick={press}>
          {months.map(([name, x]) => <text key={name + x} x={x * STEP} y="10">{name}</text>)}
          {days.map(([date, count, shade], i) => (
            <rect key={date} x={column(i) * STEP} y={((i + offset) % 7) * STEP + 18} width="10" height="10" rx="2.500" className={`shade-${shade}`}>
              <title>{`${count || 'No'} ${count === 1 ? 'contribution' : 'contributions'} on ${day.format(new Date(date))}`}</title>
            </rect>
          ))}
        </svg>
      </div>
      <p className="graph-key" aria-hidden="true"><span>Quiet</span>{[0, 1, 2, 3, 4].map((n) => <i key={n} className={`shade-${n}`} />)}<span>Busy</span></p>
    </>
  )
}
