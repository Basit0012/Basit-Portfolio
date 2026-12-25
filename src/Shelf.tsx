import { useState } from 'react'
import { film, models } from './data'
import { PlayIcon } from './icons'
import { useWatch } from './parts'

/** My Blender work on the home page, as pictures: the 3D itself loads on its own page. Point at a name to see that model, click to turn it. */
export function Shelf() {
  const [model, setModel] = useState(models.find((m) => m.id === 'ball')!)
  return (
    <div className="shelf">
    </div>
  )
}
