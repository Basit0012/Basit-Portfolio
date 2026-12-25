import { Clip } from '../Clip'
import { games, type Game } from '../data'
import { PlayIcon } from '../icons'
import { Band, useWatch } from '../parts'
import { stories } from '../work'

function Card({ game: g }: { game: Game }) {
  const watch = useWatch()
  return (
    <li className="game" data-sheet>
      <div className="shot">
        <img src={g.image} alt={g.alt} width="1200" height="750" loading="lazy" decoding="async" />
        {g.clip && <Clip src={g.clip} />}
      </div>
      <div className="game-text">
        <h2><a href={`/games/${g.slug}`}>{g.name}</a></h2>
        <p>{g.what}</p>
        <p className="game-foot">
          <span><b>{stories[g.slug].numbers[0][0]}</b> {stories[g.slug].numbers[0][1]}</span>
          {g.video && <button type="button" className="watch" onClick={() => watch(g)} aria-label={`Watch ${g.name} gameplay`}><PlayIcon /> Watch gameplay</button>}
        </p>
      </div>
    </li>
  )
}

export const Games = () => (
  <>
    <Band title="Games" count={games.length} colour="violet">
      All made in Unity 6 and C#. You can’t play them in a browser, so on three of their pages I rebuilt the interesting part for you to try.
    </Band>
    <ul className="games wrap">{games.map((g) => <Card key={g.slug} game={g} />)}</ul>
  </>
)
