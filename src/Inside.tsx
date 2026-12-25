import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { repo } from './data'
import type { Island3D, News, View } from './demos/island'
import type { MakeSketch } from './demos/sketch'
import { Picks } from './Picks'
import { settled, useOnScreen, wantsLess } from './screen'

const relicDash = `${repo('Game-Navmesh')}/blob/main/Assets`
const magma = `${repo('Magma-Ridge-Off-Road-Simulator')}/blob/main/Assets/GameEnvironment/Scripts`
const hallway = `${repo('Game')}/blob/feat/production-vertical-slice/My%20project/Assets/_Project/Scripts`

const Source = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>

const views: { id: View; name: string; what: string; file: string; href: string }[] = [
  { id: 'ground', name: 'Ground', what: 'The game makes its island when it starts: three layers of Perlin noise, lower toward the edge, with a hollow for the pond. Switch a layer off to see what it adds.', file: 'ProceduralTerrainGenerator.cs', href: `${relicDash}/Scripts/Environment/ProceduralTerrainGenerator.cs` },
  { id: 'guardian', name: 'Guardian', what: 'The guardian runs on a behaviour tree. Every frame it asks the same questions in the same order. Point at the ground to run there, and step into its circle.', file: 'EnemyBTController.cs', href: `${relicDash}/Scripts/AI/EnemyBTController.cs` },
  { id: 'water', name: 'Water', what: 'An HLSL shader. Sine and cosine waves move the surface and tilt its light, and a Fresnel term makes it paler where you look across it.', file: 'PondWaterShader.shader', href: `${relicDash}/Shaders/PondWaterShader.shader` },
  { id: 'relics', name: 'Relics', what: 'An HLSL shader. The glow breathes on a sine wave, and the rim lights up where the surface turns away from you.', file: 'RelicPulsingShader.shader', href: `${relicDash}/Shaders/RelicPulsingShader.shader` },
]
const layerNames = ['Hills', 'Ridges', 'Crags']
const tree = [
  { id: 'catch', name: 'Catch', when: 'within 1.4 m' },
  { id: 'chase', name: 'Chase', when: 'within 8 m' },
  { id: 'patrol', name: 'Patrol', when: 'otherwise' },
] as const

/** The island of Relic Dash, rebuilt in the browser. Its picture stands in until the 3D is ready, or for good if a device can't draw it. */
function Island() {
  const [view, setView] = useState(views[0])
  const [layers, setLayers] = useState([true, true, true])
  const [news, setNews] = useState<News>({ branch: 'patrol', found: 0 })
  const [live, setLive] = useState(false)
  const seed = useRef(42)
  const island = useRef<Island3D | null>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const opening = useRef(false)
  const wanted = useRef<View>('ground')

  const open = useCallback(async () => {
    if (opening.current) return
    opening.current = true
    try {
      const { openIsland } = await import('./demos/island')
      await settled()
      if (!canvas.current) return
      island.current = openIsland(canvas.current, { still: wantsLess(), onNews: setNews, onReady: () => setLive(true) })
      island.current.look(wanted.current)
      island.current.visible(onScreen.current)
    } catch {
      setLive(false) // no 3D on this device: the picture stays
    }
  }, [])
  const onScreen = useRef(false)
  const near = useOnScreen<HTMLDivElement>((on) => on && void open(), { rootMargin: '400px 0px' })
  const seen = useOnScreen<HTMLDivElement>((on) => {
    onScreen.current = on
    island.current?.visible(on)
  })
  useEffect(() => () => {
    island.current?.close()
    island.current = null
    opening.current = false
  }, [])

  const rebuild = (next: boolean[]) => {
    setLayers(next)
    island.current?.build(seed.current, next)
  }
  const run = (e: KeyboardEvent) => {
    const by = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, [number, number]>)[e.key]
    if (!by || view.id !== 'guardian') return
    e.preventDefault()
    island.current?.nudge(...by)
  }

  return (
    <div ref={near} className={`island3d${live ? ' is-live' : ''}`}>
      <div className="island3d-view" ref={seen}>
        <img src="/media/3d/island.webp" alt="A small island at night with trees, a pond and glowing relics" width="1040" height="500" loading="lazy" />
        <div ref={canvas} className="stage-canvas" tabIndex={live && view.id === 'guardian' ? 0 : -1} role="group" aria-label={`Relic Dash island in 3D. ${view.name}`} onKeyDown={run} />
        {view.id === 'guardian' && live && <p className="island3d-count">{news.found} of 3 relics</p>}
      </div>
      <Picks label="Part of the game" all={views} now={view} onPick={(v) => {
        wanted.current = v.id
        setView(v)
        void open()
        island.current?.look(v.id)
      }} />
      <div className="island3d-info">
        <div>
          <h4>Relic Dash</h4>
          <p>{view.what}</p>
          <p className="card-links"><Source href={view.href}>{view.file}</Source></p>
        </div>
        {view.id === 'ground' && (
          <div className="layers" role="group" aria-label="Noise layers">
            {layerNames.map((name, i) => <button key={name} type="button" aria-pressed={layers[i]} onClick={() => rebuild(layers.map((on, k) => (k === i ? !on : on)))}>{name}</button>)}
            <button type="button" className="layers-new" onClick={() => {
              seed.current = 1 + Math.floor(Math.random() * 99998)
              rebuild(layers)
            }}>New island</button>
          </div>
        )}
        {view.id === 'guardian' && (
          <ol className="tree" aria-label="Behaviour tree">
            {tree.map((b) => <li key={b.id} className={news.branch === b.id ? 'is-on' : undefined}><b>{b.name}</b><span>{b.when}</span></li>)}
          </ol>
        )}
      </div>
    </div>
  )
}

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
      <Island />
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
