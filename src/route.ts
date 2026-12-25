import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { drawCurtain, hasCurtain } from './curtain'
import { jumpTo, travelTo } from './hooks'
import { noGraphicsCard, wantsLess } from './screen'

/**
 * Moves between the site's pages without loading them again. Every page is also a real HTML file (scripts/prerender.mjs),
 * so an address works when it is opened directly, shared, or read by a search engine.
 */
const listeners = new Set<() => void>()
const tidy = (path: string) => path.replace(/\/+$/, '').replace(/\.html$/, '') || '/'
let current = typeof window === 'undefined' ? '/' : tidy(location.pathname)

/** Used while the pages are being written at build time. */
export const startAt = (path: string) => void (current = path)

export const usePath = () =>
  useSyncExternalStore(
    (changed) => {
      listeners.add(changed)
      return () => void listeners.delete(changed)
    },
    () => current,
    () => current,
  )

/** Where the visitor had scrolled to is kept with each step of the browser's history. */
const keepPlace = () => void (tidy(location.pathname) === current && history.replaceState({ ...history.state, y: Math.round(scrollY) }, ''))

type Way = 'open' | 'go' | 'back'
let latest: ViewTransition | undefined

function show(path: string, way: Way, y: number, hash = '', card?: HTMLElement) {
  const root = document.documentElement
  const draw = () => {
    current = path
    flushSync(() => listeners.forEach((changed) => changed()))
    const target = hash && document.getElementById(hash)
    jumpTo(target ? target.getBoundingClientRect().top + scrollY - 24 : y)
  }
  const arrive = () => {
    // Screen readers and the Tab key carry on from the new page's title
    if (!hash) document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }
  if (way === 'go' && !hash && hasCurtain(path) && !wantsLess()) {
    return void drawCurtain(path, () => {
      if (tidy(location.pathname) !== path) return // they went back before the sheet was up
      draw()
      arrive()
    })
  }
  if (!document.startViewTransition || wantsLess() || noGraphicsCard()) {
    draw()
    return arrive()
  }
  // A card grows into the page it opens. Anything else slides the next page up like a sheet.
  root.dataset.nav = way
  delete root.dataset.opened
  if (card) card.style.viewTransitionName = 'sheet'
  const move = document.startViewTransition(() => {
    if (card) card.style.viewTransitionName = ''
    draw()
    // Only now: while the card is being pictured, a page that is itself an open card must not share its name
    if (card) root.dataset.opened = ''
  })
  latest = move
  void move.ready.catch(() => {}) // a quick second click cuts the first movement short
  void move.updateCallbackDone.then(arrive, () => {})
  void move.finished.finally(() => {
    if (latest !== move) return
    delete root.dataset.nav
    delete root.dataset.opened
  })
}

export function navigate(to: string, card?: HTMLElement) {
  const url = new URL(to, location.href)
  const path = tidy(url.pathname)
  const hash = url.hash.slice(1)
  if (path === current) {
    if (!hash) travelTo(0)
    return
  }
  keepPlace()
  history.pushState({ y: 0 }, '', url)
  show(path, card ? 'open' : 'go', 0, hash, card)
}

/** Old links to parts of the single page this site used to be. */
const moved: Record<string, string> = { '#projects': '/projects', '#all-projects': '/projects', '#games': '/games', '#inside': '/games', '#blender': '/blender', '#about': '/about' }

/** Going back, or reloading, returns to the same place on the page. Runs before anything is drawn. */
export function returnToPlace() {
  history.scrollRestoration = 'manual'
  if (history.state?.y) scrollTo({ top: history.state.y, behavior: 'instant' })
}

let started = false
export function startRouter() {
  if (started) return
  started = true
  const now = current === '/' && moved[location.hash]
  if (now) {
    history.replaceState(null, '', now)
    setTimeout(() => show(now, 'back', 0)) // once React has finished taking over the page
  }
  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest('a')
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (link.target || link.hasAttribute('download') || link.origin !== location.origin) return
    if (/\.\w+$/.test(link.pathname)) return // a file, such as a certificate
    if (link.hash && tidy(link.pathname) === current) return // a place on this page
    e.preventDefault()
    if (link.hash) e.stopPropagation() // smooth scrolling would look for that place on this page
    navigate(link.href, link.closest<HTMLElement>('[data-sheet]') ?? undefined)
  })
  addEventListener('popstate', (e) => {
    const path = tidy(location.pathname)
    if (path !== current) show(path, 'back', e.state?.y ?? 0, location.hash.slice(1))
  })
  let timer = 0
  addEventListener('scroll', () => {
    clearTimeout(timer)
    timer = window.setTimeout(keepPlace, 200)
  }, { passive: true })
}
