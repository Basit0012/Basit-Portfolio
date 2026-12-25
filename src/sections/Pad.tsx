import { lazy, Suspense } from 'react'
import { savesData, useNear } from '../lib/screen'

const Controller = lazy(() => import('./Controller'))

/** The controller on the Games page. A picture of it stands there until the 3D one has loaded. */
export function Pad() {
  const [ref, near] = useNear<HTMLDivElement>()
  return (
    <section className="pad is-yellow" aria-label="Controller">
      <div className="pad-text">
        <h2>Press something</h2>
        <p>Plug in a controller and this one copies it. <span className="by-mouse">Or move your mouse over it, click its buttons, drag it round, or use the arrow keys and A, B, X and Y.</span><span className="by-touch">Or tap its buttons.</span> There’s no score. Nobody’s watching.</p>
      </div>
      <div className="pad-view" ref={ref}>
        <img src="/media/controller.webp" alt="" width="1200" height="720" loading="lazy" decoding="async" />
        {near && !savesData() && <Suspense><Controller /></Suspense>}
      </div>
    </section>
  )
}
