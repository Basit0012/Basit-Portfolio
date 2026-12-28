import { useRef, useState } from 'react'
import { Marquee } from '../ui/borrowed/Marquee'
import { ToolList, type Tech } from '../ui/icons'
import { holdWhileScrolling, noGraphicsCard, useOnScreen } from '../lib/screen'

const rows: Tech[][] = [
  ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'C++', 'Socket.IO', 'Express', 'Next.js', 'Tailwind CSS', 'MongoDB', 'JavaScript'],
  ['Unity 6', 'C#', 'Three.js', 'Blender', 'Python', 'Django', 'LangGraph', 'LangChain', 'Mistral', 'Supabase', 'Laravel'],
]

/** Everything I build with, on two belts that run past each other. Point at them, or tap, and they stop. */
export function Tools() {
  const [held, setHeld] = useState(false)
  const calm = useRef<ReturnType<typeof holdWhileScrolling>>(undefined)
  const box = useOnScreen<HTMLDivElement>((on, el) => {
    el.classList.toggle('is-on', on)
    calm.current?.()
    calm.current = on && noGraphicsCard() ? holdWhileScrolling(() => el.classList.remove('is-on'), () => el.classList.add('is-on')) : undefined
  })
  return (
    <div ref={box} className={`tools${held ? ' is-held' : ''}`} onClick={() => setHeld(!held)}>
      {rows.map((of, i) => <Marquee key={i} reverse={i % 2 === 1} seconds={of.length * 5}><ToolList of={of} /></Marquee>)}
    </div>
  )
}
