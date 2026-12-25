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
      <button type="button" className="shelf-film" onClick={() => watch({ name: film.name, youtube: film.id })} aria-label={`Watch ${film.name}`}>
        <span className="shelf-shot"><img src={film.poster} alt="" width="1280" height="720" loading="lazy" decoding="async" /><span className="film-play"><PlayIcon /></span></span>
      </button>
    </div>
  )
}
