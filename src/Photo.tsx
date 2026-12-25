import { useEffect, useRef } from 'react'
import { wantsLess } from './screen'

/** How fast the photo catches up with the pointer. Higher is quicker. */
const QUICK = 11

/** Me, leaning toward the pointer wherever it is on the first screen. */
export function Photo() {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (wantsLess() || !matchMedia('(hover: hover)').matches) return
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
    const lean = (nextX: number, nextY: number) => {
      ;[toX, toY] = [nextX, nextY]
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
    // Most of the lean happens close to the photo, so small moves there already show
    const toward = (d: number, reach: number) => Math.tanh(d / reach)
    const move = (e: PointerEvent) => {
      if (scrollY > innerHeight) return
      const r = el.getBoundingClientRect()
      lean(toward(e.clientX - r.left - r.width / 2, 260), toward(e.clientY - r.top - r.height / 2, 220))
    }
    const rest = () => lean(0, 0)
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', rest)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', rest)
    }
  }, [])
  return (
    <div ref={box} className="photo">
      <img src="/media/me.webp" alt="Basit, smiling, in glasses and a striped track jacket" width="440" height="480" fetchPriority="high" />
    </div>
  )
}
