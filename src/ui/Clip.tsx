import { useEffect, useRef, useState } from 'react'
import { holdWhileScrolling, savesData, settled, useOnScreen, wantsLess } from '../lib/screen'

/**
 * A short silent clip over a picture. It loads and plays only while it is on screen, and starts once the page has stopped moving:
 * the first frame of a video in a rounded card can hold the browser up for a tenth of a second, which would show in the middle of a scroll.
 */
export function Clip({ src }: { src: string }) {
  const [playing, setPlaying] = useState(false)
  const seen = useRef(false)
  const video = useOnScreen<HTMLVideoElement>(
    (on, el) => {
      seen.current = on
      if (on && !wantsLess() && !savesData()) void settled().then(() => (seen.current && el.isConnected ? el.play() : undefined)).catch(() => {})
      else el.pause()
    },
    { threshold: 0.4 },
  )
  // Without a graphics card, clips hold their frame while the page scrolls
  useEffect(() => {
    if (wantsLess() || savesData()) return
    return holdWhileScrolling(() => video.current?.pause(), () => seen.current && void video.current?.play().catch(() => {}))
  }, [video])
  return <video ref={video} className={playing ? 'clip is-playing' : 'clip'} src={src} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlaying={() => setPlaying(true)} />
}
