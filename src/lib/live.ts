import { useEffect, useState } from 'react'
import saved from '../content/github.json'

export type Repo = { name: string; about: string; language: string; created: string; pushed: string; site: string }
export type Github = { total: number; days: [date: string, count: number, shade: number][]; repos: Repo[] }

/** True when the site is hosted as plain files, with no /api behind it (GitHub Pages). */
export const onlyFiles = import.meta.env.VITE_ONLY_FILES === '1'

const copy = saved as unknown as Github

/** How often an open page asks again. The answer behind /api/github isn't made afresh more often than this either. */
const EVERY = 5 * 60_000

/** Starts with the copy saved at the last build, swaps in what GitHub says right now, and keeps up while the page is being looked at. */
export function useGithub() {
  const [github, setGithub] = useState(copy)
  useEffect(() => {
    if (onlyFiles) return
    const stop = new AbortController()
    let asked = 0
    let seen = ''
    const ask = () => {
      if (document.hidden || Date.now() - asked < EVERY) return
      asked = Date.now()
      fetch('/api/github', { signal: stop.signal })
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
        .then((text) => {
          if (text === seen) return // nothing new, so nothing on the page moves
          seen = text
          const now = JSON.parse(text)
          if (Array.isArray(now.days)) setGithub({ ...now, repos: now.repos ?? copy.repos })
        })
        .catch(() => {}) // offline, or GitHub is down: the last numbers stay
    }
    ask()
    const timer = setInterval(ask, 30_000)
    document.addEventListener('visibilitychange', ask, { signal: stop.signal })
    return () => {
      stop.abort()
      clearInterval(timer)
    }
  }, [])
  return github
}
