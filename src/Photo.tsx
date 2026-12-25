import { useRef } from 'react'

/** Me, leaning toward the pointer wherever it is on the first screen. */
export function Photo() {
  const box = useRef<HTMLDivElement>(null)
  return (
    <div ref={box} className="photo">
      <img src="/media/me.webp" alt="Basit, smiling, in glasses and a striped track jacket" width="440" height="480" fetchPriority="high" />
    </div>
  )
}
