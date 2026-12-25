import type { ReactNode } from 'react'
import { Clip } from './Clip'
import { games, projects, type Colour, type Game } from './data'
import { PlayIcon } from './icons'
import { useWatch } from './parts'
import { stories } from './work'

type Shown = { href: string; kind: string; name: string; what: string; colour: Colour; number: [value: string, meaning: string]; image: string; alt?: string; game?: Game }

/** What a card says about a project or a game. */
export function shown(slug: string): Shown {
  const p = projects.find((one) => one.slug === slug)
  const g = games.find((one) => one.slug === slug)
  const { name, what, colour } = (p ?? g)!
}

