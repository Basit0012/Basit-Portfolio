import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

/** useLayoutEffect, except while the page is being written at build time, where there is no layout. */
export const useBrowserLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

export const wantsLess = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** True on slow or metered connections, where big files should wait for a click. */
export const savesData = () => {
  const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return !!net?.saveData || /2g|3g/.test(net?.effectiveType ?? '')
}

let drawnByProcessor: boolean | undefined
/** True when the browser can't use a graphics card, so the processor draws all the 3D. The site then takes it easier. */
export function noGraphicsCard() {
  if (drawnByProcessor === undefined) {
    const gl = document.createElement('canvas').getContext('webgl')
    const names = gl?.getExtension('WEBGL_debug_renderer_info')
    drawnByProcessor = !gl || /swiftshader|llvmpipe|basic render|software/i.test(String(gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return drawnByProcessor
}

let scrolledAt = -1000
if (typeof window !== 'undefined') addEventListener('scroll', () => (scrolledAt = performance.now()), { passive: true, capture: true })
/** True while the page is moving. */
export const scrolling = () => performance.now() - scrolledAt < 180

/** Waits until the page has stopped moving. Heavy work starts here, so it never interrupts a scroll. */
export const settled = () =>
  new Promise<void>((done) => {
    const look = () => (scrolling() ? setTimeout(look, 90) : requestAnimationFrame(() => setTimeout(done)))
    look()
  })

/** Without a graphics card, small animations hold still while the page scrolls, so the scrolling itself stays smooth. */
export function holdWhileScrolling(stop: () => void, go: () => void) {
  if (!noGraphicsCard()) return
  let timer = 0
  const hold = () => {
    if (!timer) stop()
    clearTimeout(timer)
    timer = window.setTimeout(() => {
      timer = 0
      go()
    }, 220)
  }
  addEventListener('scroll', hold, { passive: true })
  return () => {
    clearTimeout(timer)
    removeEventListener('scroll', hold)
  }
}

/** Calls back each time the element comes on screen or leaves it. Everything that moves uses this, so nothing runs out of sight. */
export function useOnScreen<T extends Element>(callback: (on: boolean, el: T) => void, options?: IntersectionObserverInit): RefObject<T | null> {
  const ref = useRef<T>(null)
  const latest = useRef(callback)
  useEffect(() => {
    latest.current = callback
  })
  useEffect(() => {
    const el = ref.current!
    const watch = new IntersectionObserver((seen) => latest.current(seen[seen.length - 1].isIntersecting, el), options)
    watch.observe(el)
    return () => watch.disconnect()
    // The options never change after the first render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return ref
}

/** Turns true once the visitor is close to an element and has stopped scrolling. Animation libraries load then, not with the page. */
export function useNear<T extends Element>(): [RefObject<T | null>, boolean] {
  const [near, setNear] = useState(false)
  const asked = useRef(false)
  const ref = useOnScreen<T>((on) => {
    if (!on || asked.current) return
    asked.current = true
    void settled().then(() => setNear(true))
  }, { rootMargin: '900px 0px' })
  return [ref, near]
}

/** Holds an element back until it is first scrolled to, then lets it arrive. Without scripts, or with less motion, it is simply there. */
export function useArrival<T extends Element>(onArrive?: (el: T) => void) {
  const ref = useOnScreen<T>(
    (on, el) => {
      if (!on || el.classList.contains('arrived')) return
      const held = el.classList.contains('waiting')
      el.classList.remove('waiting')
      el.classList.add('arrived')
      if (held) onArrive?.(el)
    },
    { threshold: 0.25 },
  )
  useEffect(() => {
    const el = ref.current!
    if (!wantsLess() && !el.classList.contains('arrived') && el.getBoundingClientRect().top > innerHeight) el.classList.add('waiting')
  }, [ref])
  return ref
}
