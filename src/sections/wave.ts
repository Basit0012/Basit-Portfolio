import { animate, stagger } from 'animejs'

type Square = [el: SVGElement, column: number, row: number]
const far = (a: Square, b: Square) => Math.hypot(a[1] - b[1], a[2] - b[2])

let running: ReturnType<typeof animate> | undefined

/** The year arrives: every day grows into place, starting from today and running back. */
export function arrive(squares: Square[]) {
  const today = squares[squares.length - 1]
  running?.complete()
  running = animate(squares.map(([el]) => el), {
    scale: [0, 1],
    duration: 420,
    ease: 'outBack(1.6)',
    delay: (_el, i) => far(squares[i ?? 0], today) * 21 + Math.random() * 90,
  })
}

/** A ring that runs out from the day that was pressed. */
export function ripple(squares: Square[], from: number) {
  running?.complete()
  // Only the days it reaches, so a press never moves the whole year
  const near = squares.filter((s) => far(s, squares[from]) < 17).sort((a, b) => far(a, squares[from]) - far(b, squares[from]))
  running = animate(near.map(([el]) => el), {
    scale: [{ to: 0.35, duration: 130, ease: 'outQuad' }, { to: 1.25, duration: 170, ease: 'outQuad' }, { to: 1, duration: 260, ease: 'outQuad' }],
    delay: stagger(1, { modifier: (n) => far(near[Math.min(near.length - 1, Math.round(n))], near[0]) * 32 }),
  })
}
