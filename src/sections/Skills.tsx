import { lazy, Suspense, useState } from 'react'
import { skills } from '../content/data'
import { useOnScreen } from '../lib/screen'

const Figure = lazy(() => import('./figures'))

/** Each group of skills with a small line drawing that answers the pointer. The drawings load when you get near them. */
export function Skills() {
  const [near, setNear] = useState(false)
  const ref = useOnScreen<HTMLUListElement>((on) => on && setNear(true), { rootMargin: '400px 0px' })
  return (
    <ul className="skills" ref={ref}>
      {skills.map(([name, list, figure]) => (
        <li key={name}>
          <div className="figure" aria-hidden="true">{near && <Suspense><Figure of={figure} /></Suspense>}</div>
          <h3>{name}</h3>
          <p>{list}</p>
        </li>
      ))}
    </ul>
  )
}
