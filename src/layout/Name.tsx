import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react'
import { animated, to, useSprings } from '@react-spring/web'

export const letters = [['B', 'orange'], ['A', 'yellow'], ['S', 'red'], ['I', 'green'], ['T', 'blue']] as const

const limit = (n: number, most: number) => Math.max(-most, Math.min(most, n))
const lean = { mass: 1, tension: 190, friction: 7.5 }
const hop = { mass: 1, tension: 260, friction: 11 }

/** The letters of my name on springs. Push one: it lights up, leans, bumps the ones beside it, and stands up again. */
export default function Name() {
  const [springs, api] = useSprings(letters.length, () => ({ lean: 0, up: 0 }))
  const off = useRef<number[]>([])
  useEffect(() => () => off.current.forEach(clearTimeout), [])

  /** `turn` in degrees a second, `rise` in letter heights a second. The neighbours get a share of it. */
  const push = (letter: number, turn: number, rise: number) =>
    void api.start((i) => {
      const share = [1, 0.38, 0.12][Math.abs(i - letter)]
      if (!share) return
      const now = springs[i]
      const speed = (v: unknown) => (typeof v === 'number' ? v * 1000 : 0)
      return {
        lean: 0,
        up: 0,
        config: (key: string) =>
          key === 'lean'
            ? { ...lean, velocity: limit(speed(now.lean.velocity) + turn * share, 230) / 1000 }
            : { ...hop, velocity: Math.min(1.6, speed(now.up.velocity) + rise * share) / 1000, precision: 0.0005 },
      }
    })

  const light = (el: HTMLElement, i: number, touch: boolean) => {
    el.classList.add('is-lit')
    clearTimeout(off.current[i])
    // A finger has no hover, so a tapped letter goes out by itself
    if (touch) off.current[i] = window.setTimeout(() => el.classList.remove('is-lit'), 700)
  }
  const over = (i: number) => (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    light(e.currentTarget, i, false)
    const { left, width } = e.currentTarget.getBoundingClientRect()
    // Which side the push comes from, and harder when the mouse is faster
    push(i, (e.clientX < left + width / 2 ? 1 : -1) * (130 + Math.min(100, Math.abs(e.movementX) * 3)), 0)
  }
  const [i, t] = springs.slice(-2)
  return (
    <p className="end-name" aria-hidden="true">
      {springs.map((s, n) => (
        <animated.span
          key={letters[n][0]}
          style={{ '--lit': `var(--${letters[n][1]})`, transform: to([s.up, s.lean], (up, turn) => (up || turn ? `translateY(${(-up).toFixed(4)}em) rotate(${turn.toFixed(2)}deg)` : 'none')) } as unknown as CSSProperties}
          onPointerEnter={over(n)}
          onPointerLeave={(e: PointerEvent<HTMLElement>) => e.pointerType === 'mouse' && e.currentTarget.classList.remove('is-lit')}
          onPointerDown={(e: PointerEvent<HTMLElement>) => { light(e.currentTarget, n, e.pointerType !== 'mouse'); push(n, 0, 1.25) }}
        >
          {letters[n][0]}
        </animated.span>
      ))}
      {/* The king lies across the last two letters, so it goes wherever they push it */}
      <animated.b
        className="end-king"
        style={{
          transform: to([i.up, t.up, i.lean, t.lean], (iu, tu, il, tl) =>
            iu || tu || il || tl ? `translateY(${(-Math.max(iu, tu, 0) * 1.25 - Math.abs(il + tl) * 0.0016).toFixed(4)}em) rotate(${((iu - tu) * 60 + (il + tl) * 0.35).toFixed(2)}deg)` : 'none'),
        }}
      >
        <img src="/media/props/king.webp" alt="" width="875" height="208" loading="lazy" decoding="async" draggable={false} />
      </animated.b>
    </p>
  )
}
