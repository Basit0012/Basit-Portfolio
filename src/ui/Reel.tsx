import { useEffect, useRef, useState } from 'react'
import { PlayIcon, XIcon } from './icons'
import { Out } from './parts'

/** An upright video I posted: its files, the words beside it, and the post it came from. */
export type Posted = { video: string; poster: string; alt: string; name: string; says: string; length: string; post: string }

/** Plays the video in its own place, with sound, once it is asked for. Until then only the picture loads. */
function Playing({ of: r }: { of: Posted }) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = video.current!
    // The button that was pressed is gone, so the keyboard carries on from the video
    el.focus({ preventScroll: true })
    // Nobody wants sound from something they can't see
    const watch = new IntersectionObserver(([seen]) => !seen.isIntersecting && document.fullscreenElement !== el && el.pause())
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  return <video ref={video} src={r.video} poster={r.poster} aria-label={r.name} width="1080" height="1350" controls autoPlay playsInline tabIndex={0} />
}

export function Reel({ of: r }: { of: Posted }) {
  const [playing, setPlaying] = useState(false)
  return (
    <div className="reel">
      <div className="reel-screen">
        {playing
          ? <Playing of={r} />
          : (
            <button type="button" className="reel-play" onClick={() => setPlaying(true)} aria-label={`Play the video: ${r.name}`}>
              <img src={r.poster} alt={r.alt} width="1000" height="1250" loading="lazy" decoding="async" />
              <span className="film-play"><PlayIcon /></span>
            </button>
          )}
      </div>
      <div className="reel-words">
        <h3>{r.name}</h3>
        <p>{r.says}</p>
        <p className="reel-length">{r.length}</p>
        <Out className="reel-post" href={r.post}><XIcon />See the post on X</Out>
      </div>
    </div>
  )
}
