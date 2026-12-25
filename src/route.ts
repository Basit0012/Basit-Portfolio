import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { jumpTo, travelTo } from './hooks'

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

type Way = 'open' | 'go' | 'back'

function show(path: string, way: Way, y: number, hash = '', card?: HTMLElement) {
  const root = document.documentElement
  const draw = () => {
    current = path
    flushSync(() => listeners.forEach((changed) => changed()))
    const target = hash && document.getElementById(hash)
    jumpTo(target ? target.getBoundingClientRect().top + scrollY - 24 : y)
  }
    draw()
}
