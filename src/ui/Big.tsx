import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { wantsLess } from '../lib/screen'

/** Anton's capitals, in parts of the font size: how wide each one is, and the empty space on its left and right. */
const shape: Record<string, [wide: number, left: number, right: number]> = {
  A: [0.4854, 0.0146, 0.0146], B: [0.4785, 0.0381, 0.0186], C: [0.4741, 0.0312, 0.019], D: [0.4932, 0.0381, 0.0322], E: [0.4116, 0.0381, 0.0186],
  G: [0.4849, 0.0312, 0.0278], I: [0.2266, 0.0303, 0.0303], J: [0.4663, 0.0186, 0.0278], L: [0.3975, 0.0381, 0.0107], M: [0.7461, 0.0381, 0.0381],
  N: [0.498, 0.0381, 0.0381], O: [0.4863, 0.0312, 0.0312], P: [0.4722, 0.0381, 0.0161], R: [0.4766, 0.0381, 0.0186], S: [0.4614, 0.0205, 0.019],
  T: [0.3955, 0.0098, 0.0098], U: [0.4736, 0.0278, 0.0278],
}

/**
 * A title as wide as the page. Its size comes from the letters themselves, so the first and last one touch the edges exactly.
 * Things can stand on, in front of and around the letters: `on` places them by letter.
 */
export function Big({ children, on = {}, turn }: { children: string; on?: Record<number, ReactNode>; /** Phones start a new line after this many letters. */ turn?: number }) {
  const title = useLean<HTMLHeadingElement>()
  const letters = [...children.toUpperCase()].map((l) => shape[l])
  const start = letters[0][1]
  const wide = letters.reduce((sum, l) => sum + l[0], 0) - start - letters[letters.length - 1][2]
  return (
    <h1 ref={title} className="big" tabIndex={-1} aria-label={children} style={{ '--wide': wide.toFixed(4), '--start': start } as CSSProperties}>
      {[...children].map((letter, i) => (
        <Fragment key={i}>
          {i === turn && <span className="big-turn" />}
          <span className="big-letter">
            <span className="big-cut" aria-hidden="true"><i style={{ '--i': i } as CSSProperties}>{letter}</i></span>
            {on[i]}
          </span>
        </Fragment>
      ))}
    </h1>
  )
}

type Place = { /** How tall it is, and where its left and bottom edges are from the letter's, in parts of the letter size. */ tall: number; x: number; y?: number; /** How far it leans with the pointer. */ deep?: number }
const placed = ({ tall, x, y = 0, deep = 1 }: Place) => ({ '--tall': tall, '--at-x': x, '--at-y': y, '--deep': deep }) as CSSProperties

const hop = (el: Element) => {
  if (wantsLess() || el.getAnimations().some((a) => a.id === 'hop')) return
  el.animate(
    [{ transform: 'none' }, { transform: 'translateY(-16%) rotate(-7deg)', offset: 0.35, easing: 'ease-in' }, { transform: 'none', offset: 0.7 }, { transform: 'translateY(-3%)', offset: 0.84 }, { transform: 'none' }],
    { duration: 620, easing: 'ease-out', id: 'hop' },
  )
}

/** One of my Blender models, standing on a title. It hops when the pointer touches it. */
export function Prop({ name, size: [width, height], late = 0, ...place }: Place & { name: string; size: [number, number]; late?: number }) {
  return (
    <span className="prop" style={placed(place)} onPointerEnter={(e) => hop(e.currentTarget.firstElementChild!)}>
      <img src={`/media/${name}.webp`} alt="" width={width} height={height} style={{ '--late': `${late}s` } as CSSProperties} draggable={false} />
    </span>
  )
}

/** A lifebuoy thrown over a letter: half of it passes behind, half in front. */
export const Ring = (place: Place) => (
  <>
    <span className="prop is-ring is-behind" style={placed(place)}><img src="/media/props/ring.webp" alt="" width="810" height="420" draggable={false} /></span>
    <span className="prop is-ring" style={placed(place)}><img src="/media/props/ring-front.webp" alt="" width="810" height="420" draggable={false} /></span>
  </>
)

/** The scrambled cube. Press it and it solves itself. */
export function Cube(place: Place) {
  const [solved, setSolved] = useState(false)
  const box = useRef<HTMLButtonElement>(null)
  const press = () => {
    if (wantsLess()) return setSolved(!solved)
    const faces = box.current!.firstElementChild!
    if (faces.getAnimations().some((a) => a.id === 'solve')) return
    faces.animate(
      [{ transform: 'none' }, { transform: 'translateY(-46%) rotate(200deg) scale(0.86)', offset: 0.5 }, { transform: 'rotate(360deg)', offset: 0.88 }, { transform: 'translateY(-4%) rotate(360deg)', offset: 0.94 }, { transform: 'rotate(360deg)' }],
      { duration: 900, easing: 'cubic-bezier(.4, 0, .3, 1)', id: 'solve' },
    )
    setTimeout(() => setSolved((now) => !now), 430)
  }
  return (
    <button ref={box} type="button" className="prop is-cube" style={placed(place)} onClick={press} aria-label={solved ? 'Scramble the cube' : 'Solve the cube'} title={solved ? 'Scramble it' : 'Solve it'}>
      <span>
        <img src="/media/props/cube.webp" alt="" width="407" height="420" hidden={solved} draggable={false} />
        <img src="/media/props/solved.webp" alt="" width="426" height="440" hidden={!solved} draggable={false} />
      </span>
    </button>
  )
}

/** How fast things catch up with the pointer. Higher is quicker. */
const QUICK = 9

/** Sets --x and --y, from -1 to 1, following the pointer while the top of the page is in view. */
function useLean<T extends HTMLElement>() {
  const box = useRef<T>(null)
  useEffect(() => {
    if (wantsLess() || !matchMedia('(hover: hover)').matches || !box.current!.querySelector('.prop')) return
    const el = box.current!
    let frame = 0
    let last = 0
    let [x, y, toX, toY] = [0, 0, 0, 0]
    const step = (now: number) => {
      const part = 1 - Math.exp(-QUICK * Math.min(0.05, (now - last) / 1000))
      last = now
      x += (toX - x) * part
      y += (toY - y) * part
      const there = Math.abs(toX - x) + Math.abs(toY - y) < 0.002
      if (there) [x, y] = [toX, toY]
      el.style.setProperty('--x', x.toFixed(4))
      el.style.setProperty('--y', y.toFixed(4))
      frame = there ? 0 : requestAnimationFrame(step)
    }
    const move = (e: PointerEvent) => {
      if (scrollY > innerHeight || e.pointerType !== 'mouse') return
      ;[toX, toY] = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
    addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('pointermove', move)
    }
  }, [])
  return box
}
