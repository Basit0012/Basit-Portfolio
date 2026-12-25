import { useEffect, useRef, useState } from 'react'
import { Prop } from '../ui/Big'
import { Contributions, Count } from '../sections/Contributions'
import { certificates, cvs, links } from '../content/data'
import type { Github } from '../lib/live'
import { Band, Contacts, Out } from '../ui/parts'
import { Skills } from '../sections/Skills'
import { Tools } from '../sections/Tools'

const things = { 3: <Prop name="3d/table" size={[1040, 541]} tall={0.52} x={-0.08} y={-0.05} deep={1.4} /> }

/** My picture on a design canvas. My cursor arrives, clicks, says my name, and drags the picture out, each time it comes on screen. */
function Canvas() {
  const box = useRef<HTMLDivElement>(null)
  const [state, setState] = useState('') // '' is the finished picture: before the scripts run, and with reduced motion
  useEffect(() => {
    const watch = new IntersectionObserver(([seen]) => {
      if (!seen.isIntersecting) setState(' is-waiting')
      else if (seen.intersectionRatio >= 0.6) setState(' is-drawing')
    }, { threshold: [0, 0.6] })
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])
  return (
    <div ref={box} className={`canvas${state}`}>
      <div className="canvas-pick">
        <img src="/media/me.webp" alt="Basit" width={440} height={480} />
        <span className="canvas-frame" aria-hidden="true"><i /><i /><i /><i /><span className="canvas-size" /></span>
        <span className="canvas-cursor" aria-hidden="true">
          <svg viewBox="0 0 20 20" width="20" height="20"><path d="M2 2l6.2 16 2.5-6.8L17.5 8.6z" fill="currentColor" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
          <b>Basit</b>
        </span>
      </div>
    </div>
  )
}

export const About = ({ github }: { github: Github }) => (
  <>
    <Band title="About" on={things} colour="blue">
      I like the part where things go wrong: two people pressing the button at once, a certificate someone edited, an enemy that loses
      sight of you.
    </Band>
    <div className="wrap">
      <section className="split">
        <div className="me">
          <h2>Me</h2>
          <Canvas />
        </div>
        <div className="prose">
          <p>I’m Basit, a software developer from Hyderabad, in my final year of computer science. I build web systems, and I make games in Unity and scenes in Blender.</p>
          <p>I’ve solved more than 195 problems on LeetCode and GeeksforGeeks, mostly in C++. If you need an intern, you’ve just saved yourself a lot of interviews.</p>
          <Contacts />
        </div>
      </section>
    </div>
    <section className="year is-plain" aria-label="My year on GitHub">
      <div className="wrap">
        <div className="year-top">
          <p className="year-count"><Count to={github.total} />contributions on GitHub in the last year</p>
          <Out href={links.github}>My GitHub</Out>
        </div>
        <Contributions days={github.days} total={github.total} />
      </div>
    </section>
    <section className="with">
      <div className="wrap"><h2>What I work with</h2></div>
      <Tools />
      <div className="wrap"><Skills /></div>
    </section>
    <div className="wrap">
      <section className="split">
        <h2>CV</h2>
        <ul className="rows">
          {cvs.map((c) => <li key={c.name}><div><Out href={c.href}>{c.name}</Out><p>{c.what}. <Out href={c.plain} label={`${c.name}, plain version`}>Plain version</Out></p></div><span>One page, PDF</span></li>)}
        </ul>
      </section>
      <section className="split">
        <h2>Education</h2>
        <ul className="rows">
          <li><div><b>Lovely Professional University</b><p>B.Tech in Computer Science</p></div><span>Finishing May 2027</span></li>
        </ul>
      </section>
      <section className="split">
        <h2>Certificates</h2>
        <ul className="rows">
          {certificates.map((c) => (
            <li key={c.name}><div>{c.href ? <Out href={c.href}>{c.name}</Out> : <b>{c.name}</b>}</div><span>{c.by}</span></li>
          ))}
        </ul>
      </section>
    </div>
  </>
)
