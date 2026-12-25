import { useEffect, useRef, useState, type ReactNode } from 'react'
import { repo } from './data'
import type { MakeSketch } from './demos/sketch'
import { useOnScreen, wantsLess } from './screen'

const relicDash = `${repo('Game-Navmesh')}/blob/main/Assets`
const magma = `${repo('Magma-Ridge-Off-Road-Simulator')}/blob/main/Assets/GameEnvironment/Scripts`
const hallway = `${repo('Game')}/blob/feat/production-vertical-slice/My%20project/Assets/_Project/Scripts`

const Source = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>

/** A flat demo on a coloured card. */
function Demo({ name, colour, load, label, children, focus }: { name: string; colour: string; load: () => Promise<MakeSketch>; label: string; children: ReactNode; focus?: boolean }) {
  const [state, setState] = useState('')
  const running = useRef<{ visible: (on: boolean) => void; close: () => void } | null>(null)
  const on = useRef(false)
  const opened = useRef(false)
  const canvas = useOnScreen<HTMLCanvasElement>((now, el) => {
    on.current = now
    running.current?.visible(now)
    if (!now || opened.current) return
    opened.current = true
    void Promise.all([load(), import('./demos/sketch')]).then(([make, { runSketch }]) => {
      if (!el.isConnected) return
      running.current = runSketch(el, make, { still: wantsLess(), say: setState })
      running.current.visible(on.current)
    })
  }, { rootMargin: '150px 0px' })
  useEffect(() => () => {
    running.current?.close()
    running.current = null
    opened.current = false
  }, [])
  return (
    <li className={`project demo is-${colour}`}>
      <div className="demo-view">
        <canvas ref={canvas} role="img" aria-label={label} tabIndex={focus ? 0 : undefined} />
        <p className="demo-state">{state}</p>
      </div>
      <h4>{name}</h4>
      {children}
    </li>
  )
}

const loadRoute = () => import('./demos/route').then((m) => m.route)
const loadSight = () => import('./demos/sight').then((m) => m.sight)

/** How the games work, shown by running their rules here. */
export function Inside() {
  return (
    <div className="inside" id="inside">
      <h3>How they work</h3>
      <p className="prose">You need Unity to play the games, so I rebuilt these parts for the browser. They follow the rules and main numbers in the game code.</p>
      <ul className="project-cards">
        <Demo name="Magma Ridge" colour="orange" load={loadRoute} label="The seven gates of Magma Ridge from above, joined by a smooth curve with a 4x4 driving along it, and the 4x4 from the side on its springs">
          <p>A Catmull-Rom spline turns a few points into a smooth road. The game has one for its opening drive. Here it joins the seven gates.</p>
          <p className="how">Below it, the 4×4 rides on its real setup: 1,450 kg, four driven wheels, and a spring and damper on each. Its weight sits 45 cm lower than normal, so it’s harder to roll.</p>
          <p className="card-links"><Source href={`${magma}/SplineRoute.cs`}>SplineRoute.cs</Source><Source href={`${magma}/OffRoadVehicleController.cs`}>OffRoadVehicleController.cs</Source></p>
        </Demo>
        <Demo name="The Endless Hallway" colour="violet" focus load={loadSight} label="A room from above. You turn your torch, and the Observer vanishes when you look straight at it">
          <p>The Observer walks only while you can’t see it, and vanishes when you look straight at it. Point where you want to look.</p>
          <p className="how">The game first checks if it’s inside the camera’s view, then casts rays to it, so one behind a wall doesn’t count as seen. It comes back only where you aren’t looking.</p>
          <p className="card-links"><Source href={`${hallway}/Observer/ObserverVisionDetector.cs`}>ObserverVisionDetector.cs</Source><Source href={`${hallway}/Observer/ObserverTeleportValidator.cs`}>ObserverTeleportValidator.cs</Source></p>
        </Demo>
      </ul>
    </div>
  )
}
