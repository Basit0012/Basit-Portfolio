import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { games, links, projects } from './data'
import { missing, pages, type Page } from './pages'
import { startAt } from './route'

export { missing, pages }

export function html(page: Page) {
  startAt(page.path)
  return renderToString(<StrictMode><App /></StrictMode>)
}

/** A page's own facts, for search engines: who I am on the home page, and where the page belongs on the others. */
export function facts(page: Page, site: string) {
  if (page.path === '/') return me(site)
  const above = pages.filter((p) => p.path !== '/' && (p === page || page.path.startsWith(`${p.path}/`)))
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: above.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, ...(site && { item: site + p.path }) })),
  }
}

/** What the page is about, in the form search engines read. Only things the page itself says. */
const me = (site: string) => ({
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
