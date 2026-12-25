import type { ReactNode } from 'react'
import { Clip } from './Clip'
import { games, projects, type Colour, type Game } from './data'
import { PlayIcon } from './icons'
import { useWatch } from './parts'
import { stories } from './work'

type Shown = { href: string; kind: string; name: string; what: string; colour: Colour; number: [value: string, meaning: string]; image: string; alt?: string; game?: Game }

