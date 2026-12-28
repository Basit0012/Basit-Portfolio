import { Cube } from '../ui/Big'
import { cases, hiddenRepos, games, more, projects, type Project } from '../content/data'
import { stories } from '../content/work'
import { Flow } from '../sections/Flow'
import { TechList } from '../ui/icons'
import type { Github } from '../lib/live'
import { Band, useWatch } from '../ui/parts'
import { ProjectList } from '../sections/ProjectList'
import { Ride } from '../sections/Ride'

const repoName = (href?: string) => href?.split('/')[4] // https://github.com/me/NAME/…

/** Public repos that aren't on the page yet, newest first. */
function newRepos({ repos }: Github) {
  const shown = new Set([...hiddenRepos, ...[...cases.map((p) => p.code), ...games.map((g) => g.code), ...more.map((m) => m.code)].map(repoName)])
  return repos.filter((r) => r.about && r.language && !shown.has(r.name)).sort((a, b) => b.created.localeCompare(a.created)).slice(0, 4)
}

const Card = ({ project: p }: { project: Project }) => (
  <li className={`project is-${p.colour}`} data-sheet>
    <h3><a href={`/projects/${p.slug}`}>{p.name}</a></h3>
    <p>{p.what}</p>
    {p.pictured ? <img className="card-shot" src={stories[p.slug].shots[0].src} alt={stories[p.slug].shots[0].alt} width="1440" height="900" loading="lazy" decoding="async" /> : <Flow chart={p.chart} />}
    <p className="fact"><b>{p.fact[0]}</b> {p.fact[1]}</p>
    <TechList of={p.tech} />
    <p className="card-links" aria-hidden="true"><span>Read the case study</span></p>
  </li>
)

const things = { 7: <Cube tall={0.56} x={0.16} y={-0.04} deep={1.6} /> }

export function Projects({ github }: { github: Github }) {
  const fresh = newRepos(github)
  return (
    <>
      <Band title="Projects" on={things} count={[cases.length + games.length + more.length + fresh.length, 'projects']} colour="orange">
        Eleven come with a case study: the problem, what I built, the part that was hard, and what’s still missing.
      </Band>
      <div className="wrap">
        <Ride title="The main five" count={projects.length} row="project-cards" link={<a href="#all-projects">See the full list</a>}>
          {projects.map((p) => <Card key={p.slug} project={p} />)}
        </Ride>
        <ProjectList fresh={fresh} onWatch={useWatch()} />
      </div>
    </>
  )
}
