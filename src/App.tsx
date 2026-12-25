import { type ReactNode } from 'react'
import { links } from './data'
import { useSmoothScroll } from './hooks'
import { Photo } from './Photo'

const Out = ({ href, children, label }: { href: string; children: ReactNode; label?: string }) => (
  <a href={href} target="_blank" rel="noreferrer" aria-label={label}>
    {children}
  </a>
)

export function App() {
  useSmoothScroll()

  return (
    <>
      <a className="skip" href="#projects">Skip to projects</a>

      <main id="top">
        <section className="intro">
          <div>
            <h1>Basit</h1>
            <p>Software developer, from Hyderabad</p>
            <p className="open"><a href={`mailto:${links.email}?subject=Internship`}>Open to internships</a></p>
          </div>
          <Photo />
        </section>
      </main>
    </>
  )
}
