import type { ReactNode } from 'react'
import type { Github } from './live'
import { Home } from './pages/Home'

export type Page = {
  path: string
  title: string
  /** For search results and shared links. */
  description: string
  /** The picture seen first, so it can start loading before anything else. */
  picture?: string
  draw: (github: Github) => ReactNode
}

export const pages: Page[] = [
  {
    path: '/', title: 'Basit, software developer from Hyderabad', picture: '/media/me.webp',
    description: 'Basit is a software developer from Hyderabad. Web systems, Unity games with gameplay videos, and Blender models you can turn in 3D. Open to internships.',
    draw: (github) => <Home github={github} />,
  },
]
