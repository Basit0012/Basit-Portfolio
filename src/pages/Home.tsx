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

    <section className="picks wrap" aria-labelledby="picks">
      <div className="picks-head">
        <h2 id="picks">Start with these</h2>
        <a href="/projects">See all projects</a>
      </div>
      <ol>
        {picks.map((p) => (
          <li key={p.slug}>
            <a className={`pick is-${p.colour}`} href={p.href} data-sheet aria-label={`${p.name}. ${p.what}`}>
              <span className="pick-text">
                <span className="pick-kind">{p.kind}</span>
                <b>{p.name}</b>
                <span className="pick-what">{p.what}</span>
                <span className="pick-number"><b>{p.number[0]}</b> {p.number[1]}</span>
              </span>
              <span className="pick-shot">
                <img src={p.shot.src} alt="" width="1440" height="900" loading="lazy" decoding="async" />
                {p.clip && <Clip src={p.clip} />}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>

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
