import { useEffect, useState } from 'react'
import saved from '../content/github.json'

export type Repo = { name: string; about: string; language: string; created: string; pushed: string; site: string }
export type Github = { total: number; days: [date: string, count: number, shade: number][]; repos: Repo[] }

/** True when the site is hosted as plain files, with no /api behind it (GitHub Pages). */
export const onlyFiles = import.meta.env.VITE_ONLY_FILES === '1'

const copy = saved as unknown as Github

/** Starts with the copy saved at the last build, then swaps in what GitHub says right now. */
export function useGithub() {
  const [github, setGithub] = useState(copy)
  useEffect(() => {
    if (onlyFiles) return
    const stop = new AbortController()
    fetch('/api/github', { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((now) => Array.isArray(now.days) && setGithub({ ...now, repos: now.repos ?? copy.repos }))
      .catch(() => {}) // offline, or GitHub is down: the saved copy stays
    return () => stop.abort()
  }, [])
  return github
}
