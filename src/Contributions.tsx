import { useEffect, useRef } from 'react'
import type { Github } from './live'
import { useArrival } from './screen'

const STEP = 13
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })

/** A number that counts up the first time it is scrolled to. */
export function Count({ to }: { to: number }) {
  const say = (n: number) => n.toLocaleString('en-IN')
  const ref = useArrival<HTMLElement>((el) => {
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1300)
      el.textContent = say(Math.round(to * (1 - (1 - t) ** 4)))
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  // The live number can arrive after the count has run
  useEffect(() => {
    if (ref.current) ref.current.textContent = say(to)
  }, [to, ref])
  return <b ref={ref} suppressHydrationWarning>{say(to)}</b>
}

/** The GitHub contribution graph: one square a day, one column a week. */
export function Contributions({ days, total }: Pick<Github, 'days' | 'total'>) {
  const box = useArrival<HTMLDivElement>()
  const started = useRef(false)
  // On a phone the year is wider than the screen, so start at today
  useEffect(() => {
    if (started.current) return
    started.current = true
    box.current!.scrollLeft = box.current!.scrollWidth
  }, [box])

  const offset = new Date(days[0][0]).getUTCDay()
  const column = (i: number) => Math.floor((i + offset) / 7)
  const weeks = column(days.length - 1) + 1
  const months = days.flatMap(([date], i) => (date.endsWith('-01') && column(i) < weeks - 2 ? [[month.format(new Date(date)), column(i)] as const] : []))
  return (
    <>
      <div className="graph" ref={box} tabIndex={0} role="group" aria-label="GitHub contributions by day">
        <svg width={weeks * STEP - 3} height={7 * STEP + 17} viewBox={`0 0 ${weeks * STEP - 3} ${7 * STEP + 17}`} role="img" aria-label={`${total} contributions in the last year`}>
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
