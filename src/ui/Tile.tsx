import type { ReactNode } from 'react'
import { Clip } from './Clip'
import { games, projects, type Colour, type Game } from '../content/data'
import { PlayIcon } from './icons'
import { useWatch } from './parts'
import { stories } from '../content/work'

type Shown = { href: string; kind: string; name: string; what: string; colour: Colour; number: [value: string, meaning: string]; image: string; alt?: string; game?: Game }

/** What a card says about a project or a game. */
export function shown(slug: string): Shown {
  const p = projects.find((one) => one.slug === slug)
  const g = games.find((one) => one.slug === slug)
  const { name, what, colour } = (p ?? g)!
  const { numbers, shots } = stories[slug]
  return { href: `/${p ? 'projects' : 'games'}/${slug}`, kind: p?.kind ?? 'Game', name, what, colour, number: numbers[0], image: p ? shots[0].src : g!.image!, alt: g?.alt ?? '', game: g }
}

/** A coloured card with a big picture that opens its page. */
export function Tile({ of: t, shape, watch, heading: H = 'h3' }: { of: Shown; shape: 'wide' | 'wide is-flipped' | 'half'; watch?: boolean; heading?: 'h2' | 'h3' }) {
  const play = useWatch()
  return (
    <li className={`tile is-${t.colour} is-${shape}`} data-sheet>
      <div className="tile-shot">
        <img src={t.image} alt={t.alt} width="1440" height="900" loading="lazy" decoding="async" />
        {t.game?.clip && <Clip src={t.game.clip} />}
      </div>
      <div className="tile-text">
        <p className="tile-kind">{t.kind}</p>
        <H><a href={t.href}>{t.name}</a></H>
        <p>{t.what}</p>
        <div className="tile-foot">
          <p className="tile-number"><b>{t.number[0]}</b> {t.number[1]}</p>
          {watch && t.game?.video && <button type="button" className="watch" onClick={() => play(t.game!)} aria-label={`Watch ${t.name} gameplay`}><PlayIcon /> Watch gameplay</button>}
        </div>
      </div>
    </li>
  )
}

export const Tiles = ({ children }: { children: ReactNode }) => <ul className="tiles">{children}</ul>
