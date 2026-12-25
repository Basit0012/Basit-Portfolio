import type { ReactNode } from 'react'
import { games, projects } from './data'
import type { Github } from './live'
import { Band } from './parts'
import { About } from './pages/About'
import { Blender } from './pages/Blender'
import { Games } from './pages/Games'
import { Home } from './pages/Home'
import { Projects } from './pages/Projects'
import { Work } from './pages/Work'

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
  {
    path: '/projects', title: 'Projects by Basit',
    description: 'Web apps, AI agents, games and tools by Basit. Four of them with the full story: how they work, the hard part, and what is still missing.',
    draw: (github) => <Projects github={github} />,
  },
  ...projects.map((p) => ({ path: `/projects/${p.slug}`, title: `${p.name}, a project by Basit`, description: p.what, draw: (github: Github) => <Work key={p.slug} of={p} github={github} /> })),
  {
    path: '/games', title: 'Unity games by Basit',
    description: 'Four Unity 6 games by Basit, with gameplay videos and parts you can try in the browser.',
    draw: () => <Games />,
  },
  ...games.map((g) => ({ path: `/games/${g.slug}`, title: `${g.name}, a Unity game by Basit`, description: g.what, draw: (github: Github) => <Work key={g.slug} of={g} github={github} /> })),
  {
    path: '/blender', title: 'Blender work by Basit',
    description: 'A short night scene made in Blender, and models you can turn in 3D on the page.',
    draw: () => <Blender />,
  },
  {
    path: '/about', title: 'About Basit',
    description: 'Basit is a final-year computer science student and software developer from Hyderabad, looking for an internship.',
    draw: (github) => <About github={github} />,
  },
]

export const missing: Page = {
  path: '/404', title: 'Page not found', description: 'This page does not exist.',
  draw: () => <Band title="Lost" colour="yellow">There’s no page at this address. It may have moved. <a href="/">Go to the home page</a> or <a href="/projects">see my projects</a>.</Band>,
}

export const pageAt = (path: string) => pages.find((p) => p.path === path) ?? missing
