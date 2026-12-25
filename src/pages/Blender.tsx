import { Prop, Ring } from '../Big'
import { Clip } from '../Clip'
import { film, links, models, repo } from '../data'
import { PlayIcon } from '../icons'
import { Band, Out, useWatch } from '../parts'
import { Stage } from '../Stage'

/** My animated scene. YouTube itself loads only when someone presses play. */
function Film() {
  const watch = useWatch()
  return (
    <div className="film">
      <button type="button" className="film-main" onClick={() => watch({ name: film.name, youtube: film.id })} aria-label={`Watch ${film.name}`}>
        <span className="film-shot"><img src={film.poster} alt="" width="1280" height="720" /><span className="film-play"><PlayIcon /></span></span>
        <span className="film-name"><b>{film.name}</b>{film.what}</span>
      </button>
      <figure className="film-loop">
        <div className="shot"><img src={film.loop.poster} alt={film.loop.alt} width="960" height="540" loading="lazy" decoding="async" /><Clip src={film.loop.clip} /></div>
        <figcaption>{film.loop.what}</figcaption>
      </figure>
      <figure className="film-loop film-wide">
        <div className="shot"><img src={film.burnt.poster} alt={film.burnt.alt} width="1280" height="600" loading="lazy" decoding="async" /><Clip src={film.burnt.clip} /></div>
        <figcaption>{film.burnt.what}</figcaption>
      </figure>
    </div>
  )
}

const things = {
  1: <Prop name="props/ball" size={[220, 220]} tall={0.2} x={0.19} y={0.166} late={0.15} deep={1.4} />,
  3: <Ring tall={0.36} x={-0.1} y={0.22} deep={0.7} />,
}

export const Blender = () => (
  <>
    <Band title="Blender" on={things} count={[models.length, 'models to turn']} colour="green">A short night scene, and models you can pick up and turn right here on the page.</Band>
    <div className="wrap">
      <section>
        <h2>Pick one and turn it</h2>
        <Stage />
        <p className="card-links"><Out href={repo('blender-3d-models')}>All models on GitHub</Out></p>
      </section>
      <section>
        <h2>One street, three nights</h2>
        <Film />
        <p className="card-links"><Out href={links.youtube}>My YouTube channel</Out></p>
      </section>
    </div>
  </>
)
