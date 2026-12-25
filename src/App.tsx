import { links } from './data'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { lockScroll, useSmoothScroll } from './hooks'
import { Island } from './Island'
import { useGithub } from './live'
import { pageAt } from './pages'
import { CallContext, WatchContext, type Watch } from './parts'
import { startRouter, usePath } from './route'
import { countMe } from './visitors'

const Call = lazy(() => import('./Call'))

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
      <footer>
        <div className="wrap">
          <p className="footer-ask">Convinced yet?</p>
          <a className="button" href={`mailto:${links.email}`}>Email me</a>
          <Contacts />
        </div>
      </footer>
      <Player watch={watching} onClose={() => setWatching(null)} />
      {calling && <Suspense><Call onClose={() => setCalling(false)} /></Suspense>}
    </WatchContext>
    </CallContext>
  )
}
