import { useState } from 'react'
import { film, models } from './data'
import { PlayIcon } from './icons'
import { useWatch } from './parts'

/** My Blender work on the home page, as pictures: the 3D itself loads on its own page. Point at a name to see that model, click to turn it. */
export function Shelf() {
  const [model, setModel] = useState(models.find((m) => m.id === 'ball')!)
  const watch = useWatch()
  return (
    <div className="shelf">
      <div className={`stage shelf-stage is-${model.colour}`}>
        <a className="shelf-picture" href={`/blender#${model.id}`} aria-label={`${model.name}: turn it in 3D`}>
          <img key={model.id} src={model.poster} alt={model.alt} width="1040" height="541" loading="lazy" decoding="async" />
        </a>
        <ul className="stage-picks">
          {models.map((m) => (
            <li key={m.id}>
              <a
                href={`/blender#${m.id}`}
                className={m === model ? 'is-chosen' : undefined}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setModel(m)}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && setModel(m)}
              >
                {m.name}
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
  )
}
