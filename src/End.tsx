import { useEffect, useRef, type PointerEvent } from 'react'
import { canBook } from './calls'
import { links } from './data'
import { Accounts, Clock, Fact, Facts } from './Facts'
import { useCall } from './parts'
import { wantsLess } from './screen'
import { shown } from './Tile'

const letters = [['B', 'orange'], ['A', 'yellow'], ['S', 'red'], ['I', 'green'], ['T', 'blue']] as const

/** My name, at the end of every page. Push a letter: it lights up, leans, bumps the ones beside it, and stands up again. */
function Pushable() {
  const name = useRef<HTMLParagraphElement>(null)
  const push = useRef((_letter: number, _lean: number, _hop: number) => {})

  useEffect(() => {
    if (wantsLess()) return
    const all = [...name.current!.querySelectorAll('span')].map((el) => ({ el: el as HTMLElement, lean: 0, turn: 0, up: 0, rise: 0 }))
    const king = name.current!.querySelector('img')!.parentElement!
    let frame = 0
    let last = 0
    const move = (time: number) => {
      const passed = Math.min(0.032, last ? (time - last) / 1000 : 0.016)
      last = time
      let moving = false
      // Small steps, so the springs behave the same on a slow screen
      for (let t = 0; t < 4; t++) {
        const dt = passed / 4
        for (const l of all) {
          l.turn += (-190 * l.lean - 7.5 * l.turn) * dt
          l.lean += l.turn * dt
          l.rise += (-260 * l.up - 11 * l.rise) * dt
          l.up += l.rise * dt
        }
      }
      for (const l of all) {
        const still = Math.abs(l.lean) < 0.03 && Math.abs(l.turn) < 0.5 && Math.abs(l.up) < 0.0005 && Math.abs(l.rise) < 0.01
        if (still) l.lean = l.turn = l.up = l.rise = 0
        else moving = true
        l.el.style.transform = still ? '' : `translateY(${(-l.up).toFixed(4)}em) rotate(${l.lean.toFixed(2)}deg)`
      }
      // The king lies across the last two letters, so it goes wherever they push it
      const [i, t] = all.slice(-2)
      king.style.transform = i.up || t.up || i.lean || t.lean ? `translateY(${(-Math.max(i.up, t.up, 0) * 1.25 - Math.abs(i.lean + t.lean) * 0.0016).toFixed(4)}em) rotate(${((i.up - t.up) * 60 + (i.lean + t.lean) * 0.35).toFixed(2)}deg)` : ''
      frame = moving ? requestAnimationFrame(move) : 0
      if (!moving) last = 0
    }
    push.current = (letter, lean, hop) => {
      all.forEach((l, i) => {
        const share = [1, 0.38, 0.12][Math.abs(i - letter)] ?? 0
        l.turn = Math.max(-230, Math.min(230, l.turn + lean * share))
        l.rise = Math.min(1.6, l.rise + hop * share)
      })
      frame ||= requestAnimationFrame(move)
    }
    return () => cancelAnimationFrame(frame)
  }, [])

  const light = (el: HTMLElement, touch: boolean) => {
    el.classList.add('is-lit')
    clearTimeout(Number(el.dataset.off))
    // A finger has no hover, so a tapped letter goes out by itself
    if (touch) el.dataset.off = String(setTimeout(() => el.classList.remove('is-lit'), 700))
  }
  const over = (i: number) => (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    light(e.currentTarget, false)
    const { left, width } = e.currentTarget.getBoundingClientRect()
    // Which side the push comes from, and harder when the mouse is faster
    push.current(i, (e.clientX < left + width / 2 ? 1 : -1) * (130 + Math.min(100, Math.abs(e.movementX) * 3)), 0)
  }

  return (
    <p ref={name} className="end-name" aria-hidden="true">
      {letters.map(([letter, colour], i) => (
        <span
          key={letter}
          style={{ '--lit': `var(--${colour})` } as React.CSSProperties}
          onPointerEnter={over(i)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && e.currentTarget.classList.remove('is-lit')}
          onPointerDown={(e) => { light(e.currentTarget, e.pointerType !== 'mouse'); push.current(i, 0, 1.25) }}
        >
          {letter}
        </span>
      ))}
      <b className="end-king"><img src="/media/props/king.webp" alt="" width="875" height="208" loading="lazy" decoding="async" draggable={false} /></b>
    </p>
  )
}

export function End() {
  const call = useCall()
  return (
    <footer>
      <div className="wrap end-top">
        <div className="end-ask">
          <p className="footer-ask">Convinced yet?</p>
          <div className="footer-do">
            <a className="button" href={`mailto:${links.email}`}>Email me</a>
            {canBook && <button type="button" className="button is-quiet" onClick={call}>Book a call</button>}
          </div>
        </div>
        <Facts>
          <Fact name="Status"><span className="live">Open to internships</span></Fact>
          <Fact name="Based in"><Clock says /></Fact>
          <Fact name="I build">Web systems, AI agents, Unity games, Blender scenes</Fact>
          <Fact name="Start with">
            <ul className="links">{['metriverify', 'hostel-allocation', 'the-endless-hallway'].map(shown).map((t) => <li key={t.name}><a href={t.href}>{t.name}</a></li>)}</ul>
          </Fact>
          <Fact name="Email"><a href={`mailto:${links.email}`}>{links.email}</a></Fact>
          <Fact name="Elsewhere"><Accounts /></Fact>
        </Facts>
      </div>
      <div className="wrap end-stand"><Pushable /></div>
    </footer>
  )
}
