import { useRef, useState } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig } from 'motion/react'
import * as motion from 'motion/react-m'
import { film, models } from '../content/data'
import { PlayIcon } from '../ui/icons'
import { useWatch } from '../ui/parts'
import { settled, useOnScreen } from '../lib/screen'

const slide = {
  from: (way: number) => ({ x: `${way * 38}%`, opacity: 0, rotate: way * 5 }),
  here: { x: '0%', opacity: 1, rotate: 0 },
  gone: (way: number) => ({ x: `${way * -38}%`, opacity: 0, rotate: way * -5 }),
}

/** My Blender work on the home page, as pictures: the 3D itself loads on its own page. Point at a name to see that model, click to turn it. */
export function Shelf() {
  const [[model, way], setModel] = useState([models.find((m) => m.id === 'ball')!, 1])
  const [ready, setReady] = useState(false)
  const watch = useWatch()
  // Motion comes in once the shelf is near. Until then the pictures simply change.
  const near = useRef<() => void>(undefined)
  const [load] = useState(() => () => new Promise<void>((come) => (near.current = come)).then(settled).then(() => import('./motion')).then((m) => (setReady(true), m.default)))
  const shelf = useOnScreen<HTMLDivElement>((on) => on && near.current?.(), { rootMargin: '900px 0px' })

  const pick = (next: typeof model) => next !== model && setModel([next, models.indexOf(next) > models.indexOf(model) ? 1 : -1])
  return (
    <LazyMotion features={load} strict>
      <MotionConfig reducedMotion="user" transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
        <div className="shelf" ref={shelf}>
          <div className={`stage shelf-stage is-${model.colour}`}>
            <a className="shelf-picture" href={`/blender#${model.id}`} aria-label={`${model.name}: turn it in 3D`}>
              <AnimatePresence initial={false} custom={way}>
                <motion.div key={model.id} custom={way} variants={slide} initial={ready ? 'from' : false} animate="here" exit={ready ? 'gone' : undefined}>
                  <img src={model.poster} alt={model.alt} width="1040" height="541" loading="lazy" decoding="async" />
                </motion.div>
              </AnimatePresence>
            </a>
            <ul className="stage-picks">
              {models.map((m) => (
                <li key={m.id}>
                  <a
                    href={`/blender#${m.id}`}
                    className={m === model ? 'is-chosen' : undefined}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && pick(m)}
                    onFocus={(e) => e.currentTarget.matches(':focus-visible') && pick(m)}
                  >
                    {m === model && <motion.span layoutId="shelf-marker" className="shelf-marker" />}
                    <span>{m.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <button type="button" className="shelf-film" onClick={() => watch({ name: film.name, youtube: film.id })} aria-label={`Watch ${film.name}`}>
            <span className="shelf-shot"><img src={film.poster} alt="" width="1280" height="720" loading="lazy" decoding="async" /><span className="film-play"><PlayIcon /></span></span>
            <span className="shelf-words"><b>{film.name}</b>{film.what}</span>
          </button>
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}
