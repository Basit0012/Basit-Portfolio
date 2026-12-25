import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { models, type Model } from '../content/data'
import { Picks } from '../ui/Picks'
import { noGraphicsCard, savesData, settled, useOnScreen, wantsLess } from '../lib/screen'
import type { Stage3D } from './stage3d'

/** My Blender models, live in 3D. Until the 3D is ready, or if a device can't draw it, a picture stands in. */
export function Stage() {
  const [model, setModel] = useState<Model>(models[0])
  const [live, setLive] = useState(false)
  const stage = useRef<Stage3D | null>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const opening = useRef(false)
  const wanted = useRef(model)

  const open = useCallback(async () => {
    if (opening.current) return
    opening.current = true
    try {
      const { openStage } = await import('./stage3d')
      await settled()
      if (!canvas.current) return
      stage.current = openStage(canvas.current, { still: wantsLess(), onReady: () => setLive(true) })
      await stage.current.show(wanted.current)
      if (!noGraphicsCard()) for (const m of models) if (!m.motion?.file) stage.current?.warm(m)
    } catch {
      setLive(false) // no 3D on this device: the pictures stay
    }
  }, [])

  const near = useOnScreen<HTMLDivElement>((on) => on && !savesData() && void open(), { rootMargin: '500px 0px' })
  const seen = useOnScreen<HTMLDivElement>((on) => stage.current?.visible(on))
  useEffect(() => {
    if (live) stage.current?.visible(isOnScreen(seen.current))
  }, [live, seen])
  useEffect(() => () => stage.current?.close(), [])

  const pick = (next: Model) => {
    wanted.current = next
    setModel(next)
    void open()
    void stage.current?.show(next).catch(() => setLive(false))
  }
  useEffect(() => {
    const asked = models.find((m) => `#${m.id}` === location.hash)
    if (asked) pick(asked)
    // Only the address the page was opened with counts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const turn = (e: KeyboardEvent) => {
    const by = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, [number, number]>)[e.key]
    if (!by || !stage.current) return
    e.preventDefault()
    stage.current.push(...by)
  }

  return (
    <div ref={near} className={`stage is-${model.colour}${live ? ' is-live' : ''}`}>
      {/* So /blender#waves opens on the waves */}
      {models.map((m) => <i key={m.id} id={m.id} className="stage-anchor" />)}
      <div className="stage-view" ref={seen}>
        <img key={model.id} src={model.poster} alt={model.alt} width="1040" height="560" loading="lazy" />
        <div ref={canvas} className="stage-canvas" tabIndex={live ? 0 : -1} role="group" aria-label={`${model.name} in 3D. Drag it, or use the arrow keys, to turn it`} onKeyDown={turn} />
        {live && (model.motion?.again
          ? <button type="button" className="stage-again" onClick={() => stage.current?.replay()}>{model.motion.again}</button>
          : <p className="stage-hint">Drag to turn it</p>)}
      </div>
      <Picks label="Model" all={models} now={model} onPick={pick} onNear={(m) => stage.current?.warm(m)} />
    </div>
  )
}

function isOnScreen(el: Element | null) {
  const r = el?.getBoundingClientRect()
  return !!r && r.bottom > 0 && r.top < innerHeight
}
