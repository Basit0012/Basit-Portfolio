import still from './still.png?inline'
import left from './left.png?inline'
import right from './right.png?inline'
import smile from './smile.png?inline'

// Browsers don't play animated icons reliably, so the tab icon is swapped frame by frame: a small nod, a smile, then a rest.
const frames: [string, number][] = [
  [left, 260], [right, 260], [left, 260], [still, 500], [smile, 900], [still, 2600],
]

export function animateFavicon() {
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!icon || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  let i = 0
  const step = () => {
    const [src, ms] = frames[i]
    icon.href = src
    i = (i + 1) % frames.length
    setTimeout(step, ms)
  }
  setTimeout(step, 1500)
}
