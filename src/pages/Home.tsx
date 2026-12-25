import { Big, Cube, Prop, Ring } from '../Big'
import { Clip } from '../Clip'
import { Contributions, Count } from '../Contributions'
import { games } from '../data'
import { Clock, Fact, Facts, Icons, Visitors } from '../Facts'
import type { Github } from '../live'
import { Circled } from '../parts'
import { Shelf } from '../Shelf'
import { Talk } from '../Talk'
import { shown, Tile, Tiles } from '../Tile'

const first = ['metriverify', 'hostel-allocation', 'the-endless-hallway'].map(shown)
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
        <Tiles>{first.map((t, i) => <Tile key={t.name} of={t} shape={i ? 'half' : 'wide'} />)}</Tiles>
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

    <nav className="doors wrap" aria-labelledby="doors">
      <h2 id="doors">More to see</h2>
      <div>
        <a className="door is-violet" href="/games">
          <span className="door-top"><img src="/media/magma-reel.webp" alt="" width="854" height="480" loading="lazy" decoding="async" /><Clip src="/media/magma-reel.mp4" /></span>
          <span className="door-name"><b>Games</b>{games.length} made in Unity, with parts you can try here</span>
        </a>
        <a className="door is-green" href="/blender">
          <span className="door-top"><img src="/media/3d/table.webp" alt="" width="1040" height="560" loading="lazy" decoding="async" /></span>
          <span className="door-name"><b>Blender</b>A short film, and models you can turn</span>
        </a>
        <a className="door is-blue" href="/about">
          <span className="door-top"><span className="door-count"><Count to={github.total} /> contributions on GitHub in the last year</span></span>
          <span className="door-name"><b>About</b>What I like, what I know, and where I study</span>
        </a>
      </div>
    </nav>
  </>
)
