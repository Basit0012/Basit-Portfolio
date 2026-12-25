import { useCallback, useEffect, useState } from 'react'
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

/** The id of the section being read, for the menu. */
export function useCurrentSection(ids: string[]) {
  const [current, setCurrent] = useState('')
  useEffect(() => {
    const find = () => {
      const line = innerHeight * 0.4
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4
      const passed = ids.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line)
      setCurrent((atEnd ? ids[ids.length - 1] : passed[passed.length - 1]) ?? '')
    }
    find()
    addEventListener('scroll', find, { passive: true })
    addEventListener('resize', find)
    return () => {
      removeEventListener('scroll', find)
      removeEventListener('resize', find)
    }
  }, [ids])
  return current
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
