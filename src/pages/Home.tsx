import { Big, Cube, Prop, Ring } from '../ui/Big'
import { Clip } from '../ui/Clip'
import { Contributions, Count } from '../sections/Contributions'
import { games } from '../content/data'
import { Clock, Fact, Facts, Icons, Visitors } from '../layout/Facts'
import type { Github } from '../lib/live'
import { Lit } from '../ui/Lit'
import { Circled } from '../ui/parts'
import { Shelf } from '../sections/Shelf'
import { Talk } from '../layout/Talk'
import { shown, Tile, Tiles } from '../ui/Tile'

const first = ['metriverify', 'hostel-allocation', 'the-endless-hallway', 'awaaz-mat-kar'].map(shown)
const shapes = ['wide', 'half', 'half', 'wide is-flipped'] as const
const others = games.filter((g) => !first.some((f) => f.name === g.name))

const things = {
  1: <Prop name="props/knight" size={[255, 480]} tall={0.349} x={0.15} late={0.1} deep={1.2} />,
  3: <Ring tall={0.277} x={-0.153} y={0.15} deep={0.7} />,
  4: <Cube tall={0.317} x={0.17} y={-0.02} deep={1.8} />,
}

export const Home = ({ github }: { github: Github }) => (
  <>
    <header className="hero field is-yellow">
      <div className="wrap">
        <Big on={things} turn={2}>Basit</Big>
        <div className="hero-foot">
          <div>
            <p className="hero-who">Software developer, from Hyderabad</p>
            <p className="hero-say">I build <Circled>web systems</Circled> that hold up when someone pushes on them, and games in Unity.</p>
            <div className="hero-do">
              <a className="button" href="/projects">See my work</a>
              <Talk />
            </div>
          </div>
          <Facts>
            <Fact name="Now">Final year of B.Tech in CSE</Fact>
            <Fact name="Contact"><Icons /></Fact>
            <Fact name="Based in"><Clock /></Fact>
            <Visitors />
          </Facts>
        </div>
      </div>
    </header>

    <div className="wrap">
      <section>
        <div className="head"><h2>Start with these</h2><a href="/projects">See all projects</a></div>
        <Tiles>{first.map((t, i) => <Tile key={t.name} of={t} shape={shapes[i]} />)}</Tiles>
      </section>

      <section>
        <div className="head"><h2>Made in Blender</h2><a href="/blender">Everything in 3D</a></div>
        <Shelf />
      </section>

      <section>
        <div className="head"><h2>More games</h2><a href="/games">All games</a></div>
        <ul className="minis">
          {others.map((g) => (
            <li key={g.slug} className="mini">
              <div className="shot"><img src={g.image} alt={g.alt} width="1200" height="750" loading="lazy" decoding="async" />{g.clip && <Clip src={g.clip} />}</div>
              <h3><a href={`/games/${g.slug}`}>{g.name}</a></h3>
              <p>{g.what}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>

    <section className="year is-blue" aria-label="GitHub and about me">
      <div className="wrap">
        <div className="year-top">
          <p className="year-count"><Count to={github.total} />contributions on GitHub in the last year</p>
          <div>
            <Lit className="year-say">I like the part where things go wrong: two people pressing the button at once, a certificate someone edited, an enemy that loses sight of you.</Lit>
            <a href="/about">More about me</a>
          </div>
        </div>
        <Contributions days={github.days} total={github.total} />
      </div>
    </section>
  </>
)
