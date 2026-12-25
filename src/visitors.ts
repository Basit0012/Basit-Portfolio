import { useSyncExternalStore } from 'react'

export type Traffic = { you: number; here: number; people: number; views: number }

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

