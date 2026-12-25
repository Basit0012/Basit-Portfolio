import type { Github } from '../live'
import { Band, Contacts, Out } from '../parts'

export const About = ({ github }: { github: Github }) => (
  <>
    <Band title="About" colour="blue">
      I like the part where things go wrong: two people pressing the button at once, a certificate someone edited, an enemy that loses
      sight of you.
    </Band>
    <div className="wrap">
      <section className="split">
        <h2>Me</h2>
        <div className="prose">
          <p>I’m Basit, a software developer from Hyderabad, in my final year of computer science. I build web systems, and I make games in Unity and scenes in Blender.</p>
          <p>I’ve solved more than 195 problems on LeetCode and GeeksforGeeks, mostly in C++. I’m looking for an internship.</p>
          <Contacts />
        </div>
      </section>
    </div>
  </>
)
