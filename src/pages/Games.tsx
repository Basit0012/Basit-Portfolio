import { games, type Game } from '../data'
import { Band, useWatch } from '../parts'
export const Games = () => (
  <>
    <Band title="Games" count={games.length} colour="violet">
      All made in Unity 6 and C#. You can’t play them in a browser, so on three of their pages I rebuilt the interesting part for you to try.
    </Band>
  </>
)
