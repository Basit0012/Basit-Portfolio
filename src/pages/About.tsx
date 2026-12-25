import type { Github } from '../live'
import { Band, Contacts, Out } from '../parts'

export const About = ({ github }: { github: Github }) => (
  <>
    <Band title="About" colour="blue">
      I like the part where things go wrong: two people pressing the button at once, a certificate someone edited, an enemy that loses
      sight of you.
    </Band>
    <div className="wrap">
    </div>
  </>
)
