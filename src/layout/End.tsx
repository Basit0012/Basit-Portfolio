import { lazy, Suspense } from 'react'
import Magnet from '../ui/borrowed/Magnet'
import { canBook } from './calls'
import { links } from '../content/data'
import { Accounts, Clock, Fact, Facts } from './Facts'
import { useCall } from '../ui/parts'
import { useNear, wantsLess } from '../lib/screen'
import { shown } from '../ui/Tile'

const Name = lazy(() => import('./Name'))

/** My name, at the end of every page. It stands still until you are near it, then the springs arrive (Name.tsx). */
function Stand() {
  const [ref, near] = useNear<HTMLDivElement>()
  const still = (
    <p className="end-name" aria-hidden="true">
      {[...'BASIT'].map((letter) => <span key={letter}>{letter}</span>)}
      <b className="end-king"><img src="/media/props/king.webp" alt="" width="875" height="208" loading="lazy" decoding="async" draggable={false} /></b>
    </p>
  )
  return <div className="wrap end-stand" ref={ref}>{near && !wantsLess() ? <Suspense fallback={still}><Name /></Suspense> : still}</div>
}

/** A button that leans towards the mouse when it comes close. */
const Drawn = ({ children }: { children: React.ReactNode }) => <Magnet padding={70} magnetStrength={3} maxOffset={14}>{children}</Magnet>

export function End() {
  const call = useCall()
  return (
    <footer>
      <div className="wrap end-top">
        <div className="end-ask">
          <p className="footer-ask">Convinced yet?</p>
          <div className="footer-do">
            <Drawn><a className="button" href={`mailto:${links.email}`}>Email me</a></Drawn>
            {canBook && <Drawn><button type="button" className="button is-quiet" onClick={call}>Book a call</button></Drawn>}
          </div>
        </div>
        <Facts>
          <Fact name="Status"><span className="live">Open to internships and freelance work</span></Fact>
          <Fact name="Based in"><Clock says /></Fact>
          <Fact name="I build">Web systems, AI agents, Unity games, Blender scenes</Fact>
          <Fact name="Start with">
            <ul className="links">{['metriverify', 'hostel-allocation', 'the-endless-hallway'].map(shown).map((t) => <li key={t.name}><a href={t.href}>{t.name}</a></li>)}</ul>
          </Fact>
          <Fact name="Email"><a href={`mailto:${links.email}`}>{links.email}</a></Fact>
          <Fact name="Elsewhere"><Accounts /></Fact>
        </Facts>
      </div>
      <Stand />
    </footer>
  )
}
