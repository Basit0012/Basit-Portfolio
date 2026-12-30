import { Clip } from '../ui/Clip'
import { cases, games, type Game, type Project } from '../content/data'
import { Flow } from '../sections/Flow'
import { PlayIcon, TechList } from '../ui/icons'
import { HallwayDemo, IslandDemo, MagmaDemo } from '../sections/Inside'
import { Lit } from '../ui/Lit'
import type { Github } from '../lib/live'
import { Reel } from '../ui/Reel'
import { Out, Title, useWatch } from '../ui/parts'
import { stories } from '../content/work'

const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const demos: Record<string, () => React.ReactNode> = { 'the-endless-hallway': HallwayDemo, 'magma-ridge': MagmaDemo, 'relic-dash': IslandDemo }

/** The case study of one project or game. */
export function Work({ of: w, github }: { of: Project | Game; github: Github }) {
  const watch = useWatch()
  const game = 'video' in w || !('chart' in w) ? (w as Game) : undefined
  const project = game ? undefined : (w as Project)
  const all: (Project | Game)[] = game ? games : cases
  const place = all.indexOf(w)
  const next = all[(place + 1) % all.length]
  const home = game ? '/games' : '/projects'
  const { role, numbers, problem, built, hard, choices, reel, shots: [first, ...shots], result, missing } = stories[w.slug]
  const Demo = demos[w.slug]
  const updated = github.repos.find((r) => w.code?.split('/')[4] === r.name)?.pushed

  return (
    <article>
      <header className={`sheet is-${w.colour}`}>
        <div className="wrap">
          <p className="sheet-place"><a href={home}>{game ? 'All games' : 'All projects'}</a><span>Case study {place + 1} of {all.length}</span></p>
          <Title className={w.name.length > 20 ? 'is-long' : undefined}>{w.name}</Title>
          <div className="sheet-lead">
            <p>{w.what}</p>
            <div>
              <p>{role}</p>
              {updated && <p>Code last changed {date.format(new Date(updated))}</p>}
              <p className="sheet-do">
                {game?.video && <button type="button" className="button" onClick={() => watch(game)}><PlayIcon /> Watch gameplay</button>}
                {project?.live && <Out className="button" href={project.live}>Open the website</Out>}
                {w.code && <Out className="button is-quiet" href={w.code}>See the code</Out>}
              </p>
            </div>
          </div>
          <dl className="numbers">
            {numbers.map(([value, meaning]) => <div key={meaning}><dt>{value}</dt><dd>{meaning}</dd></div>)}
          </dl>
        </div>
      </header>

      <div className="wrap">
        <figure className={`lead-shot${game ? ' is-game' : ''}`}>
          <img src={first.src} alt={first.alt} width="1440" height="900" fetchPriority="high" />
          {game?.clip && <Clip src={game.clip} />}
        </figure>

        <section className="split">
          <h2>{game ? 'The idea' : 'The problem'}</h2>
          <div className="prose is-lead">{problem.map((t) => <Lit key={t}>{t}</Lit>)}</div>
        </section>
        {reel && (
          <section className="split">
            <h2>See it in action</h2>
            <Reel of={reel} />
          </section>
        )}
        <section className="split">
          <h2>What I built</h2>
          <div>
            {project && <div className={`panel is-${w.colour}`}><Flow chart={project.chart} /></div>}
            <dl className="choices">
              {built.map(([part, does]) => <div key={part}><dt>{part}</dt><dd>{does}</dd></div>)}
            </dl>
          </div>
        </section>
        <section className="split">
          <h2>The hard part</h2>
          <div className="prose is-large">
            <h3>{hard.title}</h3>
            {hard.text.map((t) => <p key={t}>{t}</p>)}
          </div>
        </section>
        {Demo && <section className="try"><h2>Try it here</h2><Demo /></section>}
        <section className="split">
          <h2>Choices I made</h2>
          <dl className="choices">
            {choices.map(([what, why]) => <div key={what}><dt>{what}</dt><dd>{why}</dd></div>)}
          </dl>
        </section>
        {shots.length > 0 && (
          <section>
            <h2>{game ? 'In the game' : 'On screen'}</h2>
            <ul className={`shots has-${shots.length}`}>
              {shots.map((s) => (
                <li key={s.src}><figure><img src={s.src} alt={s.alt} width="1440" height={game ? 810 : 900} loading="lazy" decoding="async" /><figcaption>{s.says}</figcaption></figure></li>
              ))}
            </ul>
          </section>
        )}
        <section className="split">
          <h2>The result</h2>
          <div className="prose is-large">{result.map((t) => <p key={t}>{t}</p>)}</div>
        </section>
        <section className="split">
          <h2>What’s missing</h2>
          <ul className="missing">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
        </section>
        <section className="split">
          <h2>Built with</h2>
          <TechList of={w.tech} />
        </section>
      </div>

      <a className={`next is-${next.colour}`} href={`${home}/${next.slug}`} data-sheet>
        <span className="wrap"><span>Next {game ? 'game' : 'project'}</span><b>{next.name}</b></span>
      </a>
    </article>
  )
}
