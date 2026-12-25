import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { games, links, projects } from './data'

export const html = () => renderToString(<StrictMode><App /></StrictMode>)

/** What the page is about, in the form search engines read. Only things the page itself says. */
export const facts = (site: string) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  ...(site && { url: `${site}/` }),
  mainEntity: {
    '@type': 'Person',
    name: 'Basit',
    jobTitle: 'Software developer',
    email: `mailto:${links.email}`,
    ...(site && { url: `${site}/`, image: `${site}/media/me.webp` }),
    homeLocation: { '@type': 'Place', name: 'Hyderabad, India' },
    affiliation: { '@type': 'CollegeOrUniversity', name: 'Lovely Professional University' },
    sameAs: [links.github, links.linkedin, links.x, links.youtube],
    knowsAbout: ['Web development', 'React', 'TypeScript', 'Node.js', 'Django', 'PostgreSQL', 'C++', 'Unity', 'Blender'],
  },
  hasPart: [
    ...projects.map((p) => ({ '@type': 'SoftwareSourceCode', name: p.name, description: p.what, ...(p.code && { codeRepository: p.code }) })),
    ...games.map((g) => ({ '@type': 'VideoGame', name: g.name, description: g.what, url: g.code })),
  ],
})
