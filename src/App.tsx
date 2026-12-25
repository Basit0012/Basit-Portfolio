import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Clip } from './Clip'
import { Contributions, Count } from './Contributions'
import { certificates, film, games, hiddenRepos, links, more, projects, repo, type Game, type Project } from './data'
import { Flow } from './Flow'
import { useGithub, type Github } from './live'
import { lockScroll, useSmoothScroll } from './hooks'
import { FileIcon, GithubIcon, LinkedinIcon, MailIcon, PlayIcon, TechList, XIcon } from './icons'
import { Inside } from './Inside'
import { Island } from './Island'
import { Photo } from './Photo'
import { ProjectList } from './ProjectList'
import { Reel } from './Reel'
import { Ride } from './Ride'
import { Skills } from './Skills'
import { Stage } from './Stage'

const Out = ({ href, children, label }: { href: string; children: ReactNode; label?: string }) => (
  <a href={href} target="_blank" rel="noreferrer" aria-label={label}>
    {children}
  </a>
)

/** A word ringed in red pen. The ring draws itself once the page opens. */
const Circled = ({ children }: { children: ReactNode }) => (
  <span className="circled">
    {children}
    <svg viewBox="0 0 126 38" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" d="M88 6.4C66 2.2 3 2.4 3 19.4 3 31.4 32 36 64 35.8 98 35.6 123 30.4 123 19 123 7.2 88 1 48 2.6" />
    </svg>
  </span>
)

const shortDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const repoName = (href?: string) => href?.split('/')[4] // https://github.com/me/NAME/…

/** Public repos that aren't on the page yet, newest first. */
function newRepos({ repos }: Github) {
  const shown = new Set([...hiddenRepos, ...[...projects.map((p) => p.code), ...games.map((g) => g.code), ...more.map((m) => m.code)].map(repoName)])
  return repos.filter((r) => r.about && r.language && !shown.has(r.name)).sort((a, b) => b.created.localeCompare(a.created)).slice(0, 4)
}

function ProjectCard({ project: p, updated }: { project: Project; updated?: string }) {
  return (
    <li className={`project is-${p.colour}`}>
      <h3>{p.name}</h3>
      <p>{p.what}</p>
      <p className="how">{p.how}</p>
      <Flow chart={p.chart} />
      <p className="fact"><b>{p.fact[0]}</b> {p.fact[1]}</p>
      <TechList of={p.tech} />
      {(p.live || p.code) && (
        <p className="card-links">
          {p.live && <Out href={p.live} label={`${p.name} website`}>Website</Out>}
          {p.code && <Out href={p.code} label={`${p.name} code`}>Code</Out>}
          {updated && <span>Updated {shortDate.format(new Date(updated))}</span>}
        </p>
      )}
    </li>
  )
}

/** What the dialog plays: a file from this site, or a YouTube video. */
type Watch = { name: string; video?: string; youtube?: string }

function GameCard({ game: g, onWatch }: { game: Game; onWatch: (w: Watch) => void }) {
  return (
    <li className="card">
      <div className={`shot${g.clip ? '' : ' is-still'}`}>
        {g.image && <img src={g.image} alt={g.alt} width="1200" height="750" loading="lazy" />}
        {g.clip && <Clip src={g.clip} />}
        {g.video && (
          <button type="button" className="watch" onClick={() => onWatch(g)} aria-label={`Watch ${g.name} gameplay`}>
            <PlayIcon /> Watch
          </button>
        )}
      </div>
      <div className="card-body">
        <h3>{g.name}</h3>
        <p>{g.what}</p>
        <p>{g.how}</p>
        {g.fact && <p className="fact"><b>{g.fact[0]}</b> {g.fact[1]}</p>}
        <TechList of={g.tech} />
        <p className="card-links"><Out href={g.code} label={`${g.name} code`}>Code</Out></p>
      </div>
    </li>
  )
}

function Player({ watch, onClose }: { watch: Watch | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!watch) return
    dialog.current?.showModal()
    lockScroll(true)
    return () => lockScroll(false)
  }, [watch])
  if (!watch) return null
  return (
    <dialog ref={dialog} className="player" aria-label={watch.name} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      {watch.youtube
        ? <iframe src={`https://www.youtube-nocookie.com/embed/${watch.youtube}?autoplay=1&rel=0`} title={watch.name} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        : <video src={watch.video} controls autoPlay muted playsInline />}
      <div>
        <b>{watch.name}</b>
        <button type="button" onClick={() => dialog.current?.close()}>Close</button>
      </div>
    </dialog>
  )
}

/** My animated scene. YouTube itself loads only when someone presses play. */
function Film({ onWatch }: { onWatch: (w: Watch) => void }) {
  return (
    <div className="film">
      <button type="button" className="film-main" onClick={() => onWatch({ name: film.name, youtube: film.id })} aria-label={`Watch ${film.name}`}>
        <img src={film.poster} alt="" width="1280" height="720" loading="lazy" />
        <span className="film-play"><PlayIcon /></span>
        <span className="film-name"><b>{film.name}</b>{film.what}</span>
      </button>
      <figure className="film-loop">
        <div className="shot"><img src={film.loop.poster} alt={film.loop.alt} width="960" height="540" loading="lazy" /><Clip src={film.loop.clip} /></div>
        <figcaption>{film.loop.what}</figcaption>
      </figure>
      <figure className="film-loop film-wide">
        <div className="shot"><img src={film.burnt.poster} alt={film.burnt.alt} width="1280" height="600" loading="lazy" /><Clip src={film.burnt.clip} /></div>
        <figcaption>{film.burnt.what}</figcaption>
      </figure>
    </div>
  )
}

export function App() {
  useSmoothScroll()
  const github = useGithub()
  const fresh = newRepos(github)
  const [watching, setWatching] = useState<Watch | null>(null)

  return (
    <>
      <a className="skip" href="#projects">Skip to projects</a>
      <Island />

      <main id="top">
        <section className="intro">
          <div>
            <h1>Basit</h1>
            <p>Software developer, from Hyderabad</p>
            <p className="open"><a href={`mailto:${links.email}?subject=Internship`}>Open to internships</a></p>
          </div>
          <Photo />
          <p className="bio">
            I build <Circled>web systems</Circled> that hold up when someone pushes on them, and games in Unity. I’m in my final year of computer
            science.
          </p>
          <ul className="links">
            <li><Out href={links.github}><GithubIcon />GitHub</Out></li>
            <li><Out href={links.linkedin}><LinkedinIcon />LinkedIn</Out></li>
            <li><Out href={links.x} label="@basitxek on X"><XIcon />@basitxek</Out></li>
            <li><a href={`mailto:${links.email}`}><MailIcon />{links.email}</a></li>
            {links.resume && <li><Out href={links.resume}><FileIcon />Résumé</Out></li>}
          </ul>
        </section>

        <Reel onWatch={setWatching} />

        <section id="projects">
          <Ride title="Projects" count={projects.length}>
            {projects.map((p) => <ProjectCard key={p.name} project={p} updated={github.repos.find((r) => r.name === repoName(p.code))?.pushed} />)}
          </Ride>
        </section>

        <ProjectList fresh={fresh} onWatch={setWatching} />

        <section className="github">
          <h2><Out href={links.github}><Count to={github.total} /> contributions</Out> on GitHub in the last year</h2>
          <Contributions days={github.days} total={github.total} />
        </section>

        <section id="games">
          <h2>Games</h2>
          <ul className="cards">{games.map((g) => <GameCard key={g.name} game={g} onWatch={setWatching} />)}</ul>
          <Inside />
        </section>

        <section id="blender">
          <h2>Blender</h2>
          <Film onWatch={setWatching} />
          <Stage />
          <p className="card-links">
            <Out href={repo('blender-3d-models')}>All models</Out>
            <Out href={links.youtube}>My YouTube channel</Out>
          </p>
        </section>

        <section id="about">
          <h2>About</h2>
          <p className="prose">
            I like the part where things go wrong: two people pressing the button at once, a certificate someone edited, an enemy
            that loses sight of you. I’ve solved more than 195 problems on LeetCode and GeeksforGeeks, mostly in C++.
          </p>
          <h3 className="sub">Education</h3>
          <ul className="rows">
            <li><div><b>Lovely Professional University</b><p>B.Tech in Computer Science</p></div><span>Finishing May 2027</span></li>
          </ul>
          <h3 className="sub">Skills</h3>
          <Skills />
          <h3 className="sub">Certificates</h3>
          <ul className="rows">
            {certificates.map((c) => (
              <li key={c.name}><div>{c.href ? <Out href={c.href}>{c.name}</Out> : <b>{c.name}</b>}</div><span>{c.by}</span></li>
            ))}
          </ul>
        </section>
      </main>

      <footer>
        <p>Want to work together? <a href={`mailto:${links.email}`}>Email me</a></p>
      </footer>
      <Player watch={watching} onClose={() => setWatching(null)} />
    </>
  )
}
