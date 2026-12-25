import { games, links, projects, type Colour } from '../data'
import type { Github } from '../live'
import { Circled, Contacts, Title } from '../parts'
import { Photo } from '../Photo'

export const Home = ({ github }: { github: Github }) => (
  <>
    <header className="hero field is-yellow">
      <Title>Basit</Title>
      <Photo />
      <div className="hero-text">
        <p className="hero-who">Software developer, from Hyderabad</p>
        <p className="hero-say">I build <Circled>web systems</Circled> that hold up when someone pushes on them, and games in Unity.</p>
        <p className="hero-do">
          <a className="button" href="/projects">See my work</a>
          <a className="open" href={`mailto:${links.email}?subject=Internship`}>Open to internships</a>
        </p>
        <Contacts />
      </div>
    </header>
  </>
)
