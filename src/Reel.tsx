import { Clip } from './Clip'
import { games, type Game } from './data'
import { PlayIcon } from './icons'

/** Gameplay, right after the introduction. Each clip opens the full video. */
export function Reel({ onWatch }: { onWatch: (g: Game) => void }) {
  return (
    <section className="reel" aria-label="Gameplay">
      <ul>
        {games.flatMap((g) => (g.reel && g.video ? [(
          <li key={g.name}>
            <button type="button" className="film-main" onClick={() => onWatch(g)} aria-label={`Watch ${g.name} gameplay`}>
              <img src={g.reel.image} alt="" width="854" height="480" />
              <Clip src={g.reel.clip} />
              <span className="film-name"><b>{g.name}</b><span className="reel-watch"><PlayIcon /> Watch gameplay</span></span>
            </button>
          </li>
        )] : []))}
      </ul>
    </section>
  )
}
