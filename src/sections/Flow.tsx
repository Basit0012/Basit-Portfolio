import { useEffect, useRef, type CSSProperties } from 'react'
import { holdWhileScrolling, useArrival, useBrowserLayout, useOnScreen, wantsLess } from '../lib/screen'

const W = 100
const H = 44
/** Seconds the dot takes from one box to the next, and the rest at the end of a run. */
export const BEAT = 0.85
const REST = 1.3

export type Step = {
  id: string
  x: number
  y: number
  name: string
  note: string
  /** plain: outlined. solid: filled dark. paper: white. check: dashed, for a step that can say no. end: dark and round. */
  look?: 'plain' | 'solid' | 'paper' | 'check' | 'end'
}
type Side = 'l' | 'r' | 't' | 'b'
/** From, to, and which side of each box the line leaves and enters. */
export type Link = [from: string, to: string, out: Side, into: Side]
export type FlowChart = { steps: Step[]; links: Link[]; height: number; says: string }

const point = (s: Step, side: Side): [number, number] =>
  side === 'l' ? [s.x, s.y + H / 2] : side === 'r' ? [s.x + W, s.y + H / 2] : side === 't' ? [s.x + W / 2, s.y] : [s.x + W / 2, s.y + H]

const pull = (side: Side, by: number): [number, number] => (side === 'l' ? [-by, 0] : side === 'r' ? [by, 0] : side === 't' ? [0, -by] : [0, by])

function curve(a: Step, b: Step, out: Side, into: Side) {
  const [x1, y1] = point(a, out)
  const [x2, y2] = point(b, into)
  const by = Math.max(8, Math.hypot(x2 - x1, y2 - y1) * 0.45)
  const [ax, ay] = pull(out, by)
  const [bx, by2] = pull(into, by)
  return `M${x1} ${y1}C${x1 + ax} ${y1 + ay} ${x2 + bx} ${y2 + by2} ${x2} ${y2}`
}

/** How many steps come before each box, so two boxes that happen together light up together. */
export function turns(chart: FlowChart) {
  const turn = new Map(chart.steps.map((s) => [s.id, 0]))
  for (const _ of chart.steps) for (const [from, to] of chart.links) turn.set(to, Math.max(turn.get(to)!, turn.get(from)! + 1))
  return turn
}

const at = (seconds: number, whole: number) => (seconds / whole).toFixed(4)

/** How a project works. A dot walks through it in order, and each box lights up as the dot gets there. */
export function Flow({ chart }: { chart: FlowChart }) {
  const arrival = useArrival<SVGSVGElement>((svg) => svg.setCurrentTime(0))
  const seen = useRef(false)
  const svg = useOnScreen<SVGSVGElement>((on, el) => {
    seen.current = on && !wantsLess()
    if (seen.current) el.unpauseAnimations()
    else el.pauseAnimations()
  })
  useEffect(() => holdWhileScrolling(() => svg.current?.pauseAnimations(), () => seen.current && svg.current?.unpauseAnimations()), [svg])
  // Each time a diagram appears it starts at its first step
  useBrowserLayout(() => svg.current?.setCurrentTime(0), [chart])
  const find = (id: string) => chart.steps.find((s) => s.id === id)!
  const turn = turns(chart)
  const whole = Math.max(...turn.values()) * BEAT + REST
  const both = (el: SVGSVGElement | null) => {
    arrival.current = el
    svg.current = el
  }
  return (
    <svg ref={both} className="flow" viewBox={`-3 -3 346 ${chart.height + 6}`} role="img" aria-label={chart.says}>
      {chart.links.map(([from, to, out, into]) => {
        const d = curve(find(from), find(to), out, into)
        const start = turn.get(from)! * BEAT
        // The dot sets off, arrives with the next turn, and then hides until the run starts again
        const leave = at(start, whole)
        const reach = at(turn.get(to)! * BEAT, whole)
        return (
          <g key={from + to} style={{ '--at': turn.get(to) } as CSSProperties} className="flow-link">
            <path className="flow-line" d={d} />
            <circle className="flow-dot" r="3.200" opacity="0">
              <animateMotion path={d} dur={`${whole}s`} repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes={`0;${leave};${reach};1`} />
              <animate attributeName="opacity" dur={`${whole}s`} repeatCount="indefinite" calcMode="discrete" values="0;1;0" keyTimes={`0;${leave};${reach}`} />
            </circle>
          </g>
        )
      })}
      {chart.steps.map((s) => {
        const lit = turn.get(s.id)! * BEAT
        const round = s.look === 'end' ? H / 2 : 7
        return (
          <g key={s.id} transform={`translate(${s.x} ${s.y})`}>
            <g className={`flow-step is-${s.look ?? 'plain'}`} style={{ '--at': turn.get(s.id) } as CSSProperties}>
              <rect className="flow-ring" x="-2.500" y="-2.500" width={W + 5} height={H + 5} rx={round + 2.5} opacity="0">
                <animate attributeName="opacity" dur={`${whole}s`} repeatCount="indefinite" values="0;0;1;0;0" keyTimes={`0;${at(lit, whole)};${at(lit + 0.08, whole)};${at(lit + 0.8, whole)};1`} />
              </rect>
              <rect className="flow-box" width={W} height={H} rx={round} />
              <text x={W / 2} y="19">{s.name}</text>
              <text x={W / 2} y="33" className="flow-note">{s.note}</text>
            </g>
          </g>
        )
      })}
    </svg>
  )
}
