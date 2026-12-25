import type { Github } from '../live'
import { Circled, Contacts, Title } from '../parts'
import { Photo } from '../Photo'

export const Home = ({ github }: { github: Github }) => (
  <>
    <header className="hero field is-yellow">
      <Title>Basit</Title>
      <Photo />
    </header>
  </>
)
