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
