import { useCallback, useEffect } from 'react'
import Lenis from 'lenis'
import { noGraphicsCard, wantsLess } from './screen'

let lenis: Lenis | null = null

/** Smooth scrolling, with the same feel as my hostel project. Visitors who ask for less motion keep the normal scroll. */
export function useSmoothScroll() {
  useEffect(() => {
    if (wantsLess()) return
    // Without a graphics card the browser's own scrolling is smoother than anything a script can do
    if (noGraphicsCard()) {
      Object.assign(document.documentElement.style, { scrollBehavior: 'smooth', scrollPaddingTop: '24px' })
      return
    }
    lenis = new Lenis({ lerp: 0.14, anchors: { offset: -24 }, autoRaf: true })
    return () => {
      lenis?.destroy()
      lenis = null
    }
  }, [])
}

/** Calls back on every step of the smooth scroll, or of the browser's own where that is used. */
export function onScroll(step: () => void) {
  const smooth = lenis
  if (smooth) return smooth.on('scroll', step)
  addEventListener('scroll', step, { passive: true })
  return () => removeEventListener('scroll', step)
}

/** Scrolls the page to a place, smoothly where that is wanted. */
export function travelTo(top: number) {
  if (lenis) lenis.scrollTo(top)
  else scrollTo({ top })
}

/** Puts the page at a place at once, for a page that has just opened. */
export function jumpTo(top: number) {
  lenis?.resize() // the new page is as long as it is, not as long as the last one
  lenis?.scrollTo(top, { immediate: true, force: true })
  scrollTo({ top, behavior: 'instant' })
}

/** Stops the page behind a dialog from scrolling. */
export function lockScroll(locked: boolean) {
  document.documentElement.style.overflow = locked ? 'hidden' : ''
  if (locked) lenis?.stop()
  else lenis?.start()
}

/** Switches between light and dark. The new theme spreads out from the button. The page's first script picks the starting one. */
export function useTheme() {
  return useCallback((from: HTMLElement) => {
    const root = document.documentElement
    const apply = () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
      root.dataset.theme = next
      try {
        localStorage.setItem('theme', next)
      } catch {
        // Private browsing: the choice lasts for this visit only.
      }
    }
    if (!document.startViewTransition || wantsLess()) return apply()
    const box = from.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    document.startViewTransition(apply).ready.then(
      () =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 450, easing: 'cubic-bezier(.3, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      () => {},
    )
  }, [])
}
