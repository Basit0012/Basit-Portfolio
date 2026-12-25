import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { End } from './layout/End'
import { lockScroll, useSmoothScroll } from './lib/hooks'
import { Island } from './layout/Island'
import { useGithub } from './lib/live'
import { pageAt } from './pages'
import { CallContext, WatchContext, type Watch } from './ui/parts'
import { startRouter, usePath } from './lib/route'
import { countMe } from './lib/visitors'

const Call = lazy(() => import('./layout/Call'))

function Player({ watch, onClose }: { watch: Watch | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!watch) return
    dialog.current?.showModal()
    lockScroll(true)
    return () => lockScroll(false)
  }, [watch])
  if (!watch) return null
  return (
    <dialog ref={dialog} className="player" aria-label={watch.name} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      {watch.youtube
        ? <iframe src={`https://www.youtube-nocookie.com/embed/${watch.youtube}?autoplay=1&rel=0`} title={watch.name} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        : <video src={watch.video} controls autoPlay muted playsInline />}
      <div>
        <b>{watch.name}</b>
        <button type="button" onClick={() => dialog.current?.close()}>Close</button>
      </div>
    </dialog>
  )
}

export function App() {
  useSmoothScroll()
  useEffect(startRouter, [])
  useEffect(countMe, [])
  const github = useGithub()
  const page = pageAt(usePath())
  const [watching, setWatching] = useState<Watch | null>(null)
  const [calling, setCalling] = useState(false)
  const call = useCallback(() => setCalling(true), [])
  useEffect(() => {
    document.title = page.title
    setWatching(null)
  }, [page])

  return (
    <CallContext value={call}>
    <WatchContext value={setWatching}>
      <a className="skip" href="#main">Skip to the page</a>
      <Island />
      <main id="main" key={page.path}>{page.draw(github)}</main>
      <End />
      <Player watch={watching} onClose={() => setWatching(null)} />
      {calling && <Suspense><Call onClose={() => setCalling(false)} /></Suspense>}
    </WatchContext>
    </CallContext>
  )
}
