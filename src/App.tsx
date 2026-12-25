import { useSmoothScroll } from './hooks'

export function App() {
  useSmoothScroll()

  return (
    <>
      <a className="skip" href="#projects">Skip to projects</a>

      <main id="top">
      </main>
    </>
  )
}
