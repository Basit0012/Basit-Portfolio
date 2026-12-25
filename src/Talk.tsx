import { useEffect, useRef, useState } from 'react'

/** "Open to internships". Point at it, tap it or press Enter, and a card with every way to reach me opens above it. */
export function Talk() {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const pointed = useRef(false)
  const timer = useRef(0)

  return (
    <div
      ref={box}
      className={`talk${open ? ' is-open' : ''}`}
    >
      <button ref={button} type="button" className="open" aria-expanded={open} aria-controls="talk" onClick={() => setOpen(pointed.current || !open)}>
        <span>Open to internships</span>
      </button>
      <div className="talk-card" id="talk" role="group" aria-label="Ways to reach me">
        <b>Go on, say hi</b>
        <p>I finish my degree in May 2027. Smart teams won’t wait that long.</p>
      </div>
    </div>
  )
}
