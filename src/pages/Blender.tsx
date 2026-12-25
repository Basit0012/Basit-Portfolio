import { Prop, Ring } from '../ui/Big'
import { Clip } from '../ui/Clip'
import { film, links, models, repo, scenes } from '../content/data'
import { PlayIcon } from '../ui/icons'
import { Band, Out, useWatch } from '../ui/parts'
import { Ride } from '../sections/Ride'
import { Stage } from '../sections/Stage'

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

const files = `${repo('blender-3d-models')}/blob/main/practice`

/** A wall of simulations that slides past as you scroll. Each opens its Blender file on GitHub. */
const Wall = () => (
  <Ride title="Simulations on a loop" count={scenes.length} row="wall" link={<Out href={repo('blender-3d-models')}>All files on GitHub</Out>}>
    {scenes.map((s) => (
      <li key={s.file} className={s.big ? 'is-big' : undefined}>
        <Out href={`${files}/${s.file}.blend`} className="scene" label={`${s.name}: Blender file on GitHub`}>
          <span className="shot"><img src={`/media/sims/${s.file}.webp`} alt={s.alt} width="840" height="560" loading="lazy" decoding="async" /><Clip src={`/media/sims/${s.file}.mp4`} /></span>
          <p><b>{s.name}</b><span>{s.how}</span></p>
        </Out>
      </li>
    ))}
  </Ride>
)

const things = {
  1: <Prop name="props/ball" size={[220, 220]} tall={0.2} x={0.19} y={0.166} late={0.15} deep={1.4} />,
  3: <Ring tall={0.36} x={-0.1} y={0.22} deep={0.7} />,
}

export const Blender = () => (
  <>
    <Band title="Blender" on={things} count={[models.length, 'models to turn']} colour="green">Models you can pick up and turn right here, simulations on a loop, and one short night scene.</Band>
    <div className="wrap">
      <section>
        <h2>Pick one and turn it</h2>
        <Stage />
        <p className="card-links"><Out href={repo('blender-3d-models')}>All models on GitHub</Out></p>
      </section>
      <Wall />
      <section>
        <h2>One street, three nights</h2>
        <Film />
        <p className="card-links"><Out href={links.youtube}>My YouTube channel</Out></p>
      </section>
    </div>
  </>
)
