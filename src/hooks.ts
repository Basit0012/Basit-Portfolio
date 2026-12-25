import { useEffect } from 'react'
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

/** Scrolls the page to a place, smoothly where that is wanted. */
export function travelTo(top: number) {
  if (lenis) lenis.scrollTo(top)
  else scrollTo({ top })
}
