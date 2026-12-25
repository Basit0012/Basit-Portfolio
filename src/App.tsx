import { type ReactNode } from 'react'
import { useSmoothScroll } from './hooks'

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
          </div>
        </section>
      </main>
    </>
  )
}
