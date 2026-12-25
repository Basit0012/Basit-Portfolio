import { useSyncExternalStore } from 'react'
import { onlyFiles } from './live'

type Traffic = { you: number; here: number; people: number; views: number }

const EVERY = 30_000
const listeners = new Set<() => void>()
let traffic: Traffic | null = null
let opened = true // this visit still has to be counted

export const useTraffic = () =>
  useSyncExternalStore(
    (changed) => {
      listeners.add(changed)
      return () => void listeners.delete(changed)
    },
    () => traffic,
    () => null,
  )

/** A random id this browser makes up for itself, so the same person isn't counted twice. */
function myId() {
  try {
    const known = localStorage.getItem('visitor')
    if (known) return known
    const id = crypto.randomUUID()
    localStorage.setItem('visitor', id)
    return id
  } catch {
    return crypto.randomUUID() // private browsing: a new visitor each time
  }
}

/** Says "I'm here" now and every half minute while the page is being looked at, and "I've left" on the way out. */
export function countMe() {
  if (onlyFiles || !window.isSecureContext) return () => {} // nothing to ask, or no random ids
  const id = myId()
  let timer = 0
  let off = false
  const say = async () => {
    clearTimeout(timer)
    if (off || document.hidden) return
    const first = opened
    opened = false
    try {
      const r = await fetch('/api/visitors', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, opened: first }) })
      if (!r.ok) {
        off = true // no counter connected: don't ask again
        return
      }
      traffic = await r.json()
      listeners.forEach((changed) => changed())
    } catch {
      opened = first // Offline for a moment. The next one may get through.
    }
    clearTimeout(timer)
    if (!off) timer = window.setTimeout(say, EVERY)
  }
  const look = () => void say()
  const leave = () => void (off || navigator.sendBeacon('/api/visitors', new Blob([JSON.stringify({ id, left: true })], { type: 'application/json' })))
  void say()
  document.addEventListener('visibilitychange', look)
  addEventListener('pagehide', leave)
  return () => {
    off = true
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', look)
    removeEventListener('pagehide', leave)
  }
}
