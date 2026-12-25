import { Prop } from '../Big'
import { games } from '../data'
import { Band } from '../parts'
import { shown, Tile, Tiles } from '../Tile'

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
const things = {
  1: <Prop name="props/black-knight" size={[321, 600]} tall={0.52} x={0.1} late={0.05} deep={1} />,
  2: <Prop name="props/black-pawn" size={[277, 600]} tall={0.46} x={0.27} late={0.15} deep={1.5} />,
  4: <Prop name="props/black-king" size={[167, 700]} tall={0.68} x={0.26} late={0.25} deep={2} />,
}
const shapes = ['wide', 'half', 'wide is-flipped', 'half'] as const

/** The Endless Hallway across the page, two side by side, then Hollow Loop across it. */
const order = [games[0], games[1], games[3], games[2]]

export const Games = () => (
  <>
    <Band title="Games" on={things} count={[games.length, 'games']} colour="red">
      All made in Unity 6 and C#. You can’t play them in a browser, so on three of their pages I rebuilt the interesting part for you to try.
    </Band>
    <ul className="games wrap">{games.map((g) => <Card key={g.slug} game={g} />)}</ul>
  </>
)
