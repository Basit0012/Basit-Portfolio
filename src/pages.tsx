import type { ReactNode } from 'react'
import type { Github } from './live'

export type Page = {
  path: string
  title: string
  /** For search results and shared links. */
  description: string
  /** The picture seen first, so it can start loading before anything else. */
  picture?: string
  draw: (github: Github) => ReactNode
}

