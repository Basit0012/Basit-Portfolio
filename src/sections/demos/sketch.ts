import { noGraphicsCard, scrolling } from '../../lib/screen'

/** What a flat demo gives back: how to draw a frame, and what to do with the pointer. Places are in CSS pixels. */
export type Sketch = {
  frame: (seconds: number, width: number, height: number) => void
  move?: (x: number, y: number) => void
  down?: (x: number, y: number) => boolean
  up?: () => void
  leave?: () => void
  key?: (key: string) => boolean
}
export type MakeSketch = (pen: CanvasRenderingContext2D, say: (state: string) => void) => Sketch

export const FONT = "600 13px 'Host Grotesk Variable', system-ui, sans-serif"
export const INK = '#17171a'

/** Runs a flat demo in a canvas, only while it is on screen. */
export function runSketch(canvas: HTMLCanvasElement, make: MakeSketch, { still, say }: { still: boolean; say: (state: string) => void }) {
  const pen = canvas.getContext('2d')!
  const sketch = make(pen, say)
  let w = 0
  let h = 0
  let seen = false
  let frame = 0
  const easy = noGraphicsCard()
  let last = 0
  const draw = (seconds: number) => {
    if (!w) return
    const sharp = canvas.width / w
    pen.setTransform(sharp, 0, 0, sharp, 0, 0)
    pen.clearRect(0, 0, w, h)
    sketch.frame(seconds, w, h)
  }
  const loop = (now: number) => {
    frame = 0
    if (!seen) return
    if (easy && scrolling()) return void (frame = requestAnimationFrame(loop))
    draw(Math.min(0.05, (now - last) / 1000 || 0.016))
    last = now
    frame = requestAnimationFrame(loop)
  }
  const wake = () => {
    if (still || frame || !seen) return
    last = 0
    frame = requestAnimationFrame(loop)
  }
  const size = new ResizeObserver(() => {
    w = canvas.clientWidth
    h = canvas.clientHeight
    const sharp = Math.min(2, devicePixelRatio)
    canvas.width = Math.round(w * sharp)
    canvas.height = Math.round(h * sharp)
    draw(still ? 0.016 : 0)
  })
  size.observe(canvas)

  const where = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top] as const
  }
  const move = (e: PointerEvent) => {
    sketch.move?.(...where(e))
    if (still) draw(0.016)
  }
  const down = (e: PointerEvent) => {
    // Holding something keeps the page from scrolling under the finger
    if (sketch.down?.(...where(e))) canvas.setPointerCapture(e.pointerId)
    move(e)
  }
  const touch = (e: TouchEvent) => {
    const r = canvas.getBoundingClientRect()
    if (sketch.down?.(e.touches[0].clientX - r.left, e.touches[0].clientY - r.top)) e.preventDefault()
  }
  const up = () => sketch.up?.()
  const leave = () => sketch.leave?.()
  const key = (e: KeyboardEvent) => {
    if (!sketch.key?.(e.key)) return
    e.preventDefault()
    if (still) draw(0.016)
  }
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('touchstart', touch, { passive: false })
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('pointerleave', leave)
  canvas.addEventListener('keydown', key)
  return {
    visible(on: boolean) {
      seen = on
      if (on) wake()
    },
    close() {
      cancelAnimationFrame(frame)
      size.disconnect()
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('touchstart', touch)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('keydown', key)
    },
  }
}
