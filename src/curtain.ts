/**
 * The moment between pages: a sheet in the next page's colour slides up with its name, one of my models lands on the word,
 * the page changes behind it, and the sheet lifts off.
 */
type Sheet = { word: string; colour: string; model: string }
const sheets: Record<string, Sheet> = {
  '/': { word: 'Basit', colour: 'yellow', model: 'props/knight' },
  '/projects': { word: 'Projects', colour: 'orange', model: 'props/cube' },
  '/games': { word: 'Games', colour: 'red', model: 'props/black-knight' },
  '/blender': { word: 'Blender', colour: 'green', model: 'props/ball' },
  '/about': { word: 'About', colour: 'blue', model: '3d/table' },
}
const picture = (path: string) => `/media/${sheets[path].model}.webp`
export const hasCurtain = (path: string) => path in sheets

let warm = false
/** Fetches the small pictures when someone reaches for the menu, so none of them arrives late. */
export function warmCurtain() {
  if (warm) return
  warm = true
  for (const path in sheets) new Image().src = picture(path)
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const ease = 'cubic-bezier(.7, 0, .2, 1)'
let up: HTMLElement | undefined

export async function drawCurtain(path: string, change: () => void) {
  const { word, colour } = sheets[path]
  const root = document.documentElement
  const old = up
  const sheet = document.createElement('div')
  sheet.className = `curtain is-${colour}`
  sheet.setAttribute('aria-hidden', 'true')
  sheet.innerHTML = `<p>${word}<img src="${picture(path)}" alt=""></p>`
  document.body.append(sheet)
  up = sheet
  root.dataset.curtain = '' // the next page's title waits to be seen before it moves
  const finish = (a: Animation) => a.finished.catch(() => {})
  await finish(sheet.animate({ transform: ['translateY(100%)', 'none'] }, { duration: 360, easing: ease }))
  old?.remove()
  if (up !== sheet) return
  change()
  await wait(300)
  if (up !== sheet) return
  delete root.dataset.curtain
  await finish(sheet.animate({ transform: ['none', 'translateY(-100%)'] }, { duration: 400, easing: ease, fill: 'forwards' }))
  sheet.remove()
  if (up === sheet) up = undefined
}
