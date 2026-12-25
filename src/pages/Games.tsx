import { Prop } from '../ui/Big'
import { games } from '../content/data'
import { Pad } from '../sections/Pad'
import { Band } from '../ui/parts'
import { shown, Tile, Tiles } from '../ui/Tile'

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
    <div className="wrap first">
      <Tiles>{order.map((g) => <Tile key={g.slug} of={shown(g.slug)} shape={shapes[games.indexOf(g)]} watch heading="h2" />)}</Tiles>
      <Pad />
    </div>
  </>
)
