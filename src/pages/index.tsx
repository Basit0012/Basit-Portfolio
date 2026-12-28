import type { ReactNode } from 'react'
import { cases, games } from '../content/data'
import type { Github } from '../lib/live'
import { Band } from '../ui/parts'
import { About } from './About'
import { Blender } from './Blender'
import { Games } from './Games'
import { Home } from './Home'
import { Projects } from './Projects'
import { Work } from './Work'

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
    path: '/', title: 'Basit, software developer from Hyderabad',
    description: 'Basit is a software developer from Hyderabad. Web systems, Unity games and Blender models you can turn in 3D. Open to internships and freelance work.',
    draw: (github) => <Home github={github} />,
  },
  {
    path: '/projects', title: 'Projects by Basit',
    description: 'Web apps, AI agents, games and tools by Basit. Eleven come with a case study: the problem, what was built, the hard part, and what is still missing.',
    draw: (github) => <Projects github={github} />,
  },
  ...cases.map((p) => ({ path: `/projects/${p.slug}`, title: `${p.name}, a case study by Basit`, description: p.what, draw: (github: Github) => <Work key={p.slug} of={p} github={github} /> })),
  {
    path: '/games', title: 'Games by Basit, in Three.js and Unity',
    description: 'A multiplayer browser game in Three.js and four Unity 6 games by Basit, with gameplay videos and parts you can try on the page.',
    draw: () => <Games />,
  },
  ...games.map((g) => ({ path: `/games/${g.slug}`, title: `${g.name}, a ${g.tech[0].split(' ')[0]} game by Basit`, description: g.what, draw: (github: Github) => <Work key={g.slug} of={g} github={github} /> })),
  {
    path: '/blender', title: 'Blender work by Basit',
    description: 'A short night scene made in Blender, and models you can turn in 3D on the page.',
    draw: () => <Blender />,
  },
  {
    path: '/about', title: 'About Basit',
    description: 'Basit is a final-year computer science student and software developer from Hyderabad. Open to internships and freelance work.',
    draw: (github) => <About github={github} />,
  },
]

export const missing: Page = {
  path: '/404', title: 'Page not found', description: 'This page does not exist.',
  draw: () => <Band title="Lost" colour="yellow">There’s no page at this address. It may have moved. <a href="/">Go to the home page</a> or <a href="/projects">see my projects</a>.</Band>,
}

export const pageAt = (path: string) => pages.find((p) => p.path === path) ?? missing
