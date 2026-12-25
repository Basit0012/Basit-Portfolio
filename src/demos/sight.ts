import { FONT, INK, type MakeSketch } from './sketch'

/** ObserverConfig.cs, in metres, seconds and degrees. Only `gone` is shorter here than in the game, so you don't have to wait. */
const rules = { direct: 14, edge: 38, hold: 0.35, tooNear: 2.6, stalk: 1.4, dissolve: 1.15, minAway: 4.5, minApart: 2.5, gone: 0.9 }

type Point = { x: number; y: number }
type Wall = [x: number, y: number, w: number, h: number]
const ROOM = { w: 18, h: 13.4 }
const walls: Wall[] = [[3.4, 3.2, 1, 2.8], [6.6, 1.6, 2.6, 0.9], [13.2, 2.8, 1, 3], [11.4, 8.6, 2.8, 0.9], [4.2, 9.6, 2.4, 0.9]]
/** Places it may come back to, like the named spots along the game's corridor. */
const spots: Point[] = [{ x: 1.6, y: 2 }, { x: 2.1, y: 4.8 }, { x: 7.8, y: 0.8 }, { x: 11.6, y: 1.4 }, { x: 16, y: 1.8 }, { x: 15.8, y: 5 }, { x: 16.2, y: 11.8 }, { x: 12.8, y: 10.9 }, { x: 5.2, y: 11.8 }, { x: 1.5, y: 10.4 }]
const you: Point = { x: 9, y: 7 }
const rad = Math.PI / 180

/** How far a ray goes before a wall stops it. */
function cast(from: Point, angle: number) {
  const dx = Math.cos(angle)
  const dy = Math.sin(angle)
  let far = Math.min(dx > 0 ? (ROOM.w - from.x) / dx : dx < 0 ? -from.x / dx : 99, dy > 0 ? (ROOM.h - from.y) / dy : dy < 0 ? -from.y / dy : 99)
  for (const [x, y, w, h] of walls) {
    const a = (x - from.x) / dx
    const b = (x + w - from.x) / dx
    const c = (y - from.y) / dy
    const d = (y + h - from.y) / dy
    const enter = Math.max(Math.min(a, b), Math.min(c, d))
    const leave = Math.min(Math.max(a, b), Math.max(c, d))
    if (leave >= enter && enter > 0) far = Math.min(far, enter)
  }
  return far
}
const between = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const turnTo = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

/** ObserverVisionDetector: is it inside the view, and can a ray get there? */
function check(look: number, it: Point) {
  const angle = Math.atan2(it.y - you.y, it.x - you.x)
  const off = Math.abs(turnTo(look, angle)) / rad
  const clear = cast(you, angle) >= between(you, it)
  return { inView: off <= rules.edge, clear, visible: off <= rules.edge && clear, direct: off <= rules.direct && clear }
}

type State = 'Stalking' | 'Seen' | 'Vanishing' | 'Gone'
const words: Record<State, string> = { Stalking: 'It is moving', Seen: 'It stands still', Vanishing: 'It vanishes', Gone: 'It is choosing a new spot' }

/** You turn, it hides. Seen from above. */
export const sight: MakeSketch = (pen, say) => {
  let look = -1.2
  let want: number | null = null
  let time = 0
  let hold = 0
  let clock = 0
  let state: State = 'Stalking'
  let it: Point = { ...spots[1] }
  let map = { scale: 1, x: 0, y: 0 }
  const enter = (next: State) => {
    if (next === state) return
    state = next
    clock = 0
    say(words[next])
  }
  say(words[state])

  /** ObserverTeleportValidator: unseen, not too near you, and not where it just was. */
  const move = () => {
    const free = spots.filter((s) => !check(look, s).visible && between(s, you) >= rules.minAway && between(s, it) >= rules.minApart)
    if (!free.length) return
    it = { ...free[Math.floor(Math.random() * free.length)] }
    hold = 0
    enter('Stalking')
  }

  const think = (dt: number) => {
    clock += dt
    if (state === 'Vanishing') return void (clock > rules.dissolve && enter('Gone'))
    if (state === 'Gone') return void (clock > rules.gone && move())
    const seen = check(look, it)
    hold = seen.direct ? hold + dt : 0
    if (hold >= rules.hold || between(it, you) <= rules.tooNear) return enter('Vanishing')
    enter(seen.visible ? 'Seen' : 'Stalking')
    if (seen.visible) return
    // It only walks while you can't see it, sliding along walls
    const angle = Math.atan2(you.y - it.y, you.x - it.x)
    for (const turn of [0, 0.7, -0.7, 1.4, -1.4]) {
      const next = { x: it.x + Math.cos(angle + turn) * rules.stalk * dt, y: it.y + Math.sin(angle + turn) * rules.stalk * dt }
      if (walls.some(([x, y, w, h]) => next.x > x - 0.45 && next.x < x + w + 0.45 && next.y > y - 0.45 && next.y < y + h + 0.45)) continue
      it = next
      break
    }
  }

  const X = (x: number) => map.x + x * map.scale
  const Y = (y: number) => map.y + y * map.scale
  const cone = (half: number) => {
    pen.beginPath()
    pen.moveTo(X(you.x), Y(you.y))
    for (let i = 0; i <= 90; i++) {
      const a = look + (i / 45 - 1) * half * rad
      const far = cast(you, a)
      pen.lineTo(X(you.x + Math.cos(a) * far), Y(you.y + Math.sin(a) * far))
    }
    pen.closePath()
    pen.fill()
  }

  return {
    frame(dt, w, h) {
      time += dt
      const scale = Math.max(w / ROOM.w, h / ROOM.h)
      map = { scale, x: (w - ROOM.w * scale) / 2, y: (h - ROOM.h * scale) / 2 }
      // Nobody at the controls: look around slowly
      const goal = want ?? time * 0.55 + Math.sin(time * 0.9) * 0.7
      look += turnTo(look, goal) * Math.min(1, dt * 9)
      think(dt)

      pen.fillStyle = 'rgb(255 255 255 / .28)'
      cone(rules.edge)
      pen.fillStyle = 'rgb(255 255 255 / .55)'
      cone(rules.direct)
      pen.fillStyle = INK
      for (const [x, y, bw, bh] of walls) {
        pen.beginPath()
        pen.roundRect(X(x), Y(y), bw * scale, bh * scale, 4)
        pen.fill()
      }

      const present = state === 'Stalking' || state === 'Seen'
      const seen = check(look, it)
      if (present && seen.inView) {
        // The ray the game casts: it stops at a wall, or reaches the Observer
        const angle = Math.atan2(it.y - you.y, it.x - you.x)
        const far = Math.min(cast(you, angle), between(you, it))
        const end = [X(you.x + Math.cos(angle) * far), Y(you.y + Math.sin(angle) * far)] as const
        pen.strokeStyle = seen.clear ? '#c81e1e' : INK
        pen.lineWidth = 2
        pen.setLineDash(seen.clear ? [] : [4, 5])
        pen.beginPath()
        pen.moveTo(X(you.x), Y(you.y))
        pen.lineTo(...end)
        pen.stroke()
        pen.setLineDash([])
        if (!seen.clear) {
          pen.beginPath()
          pen.arc(...end, 4, 0, 7)
          pen.fill()
        }
      }

      // The Observer, in its dark suit. It breaks into squares when it goes.
      if (state !== 'Gone') {
        const r = 0.62 * scale
        const facing = Math.atan2(you.y - it.y, you.x - it.x)
        const lost = state === 'Vanishing' ? clock / rules.dissolve : 0
        pen.save()
        pen.translate(X(it.x), Y(it.y))
        pen.rotate(facing)
        if (lost) {
          for (let i = 0; i < 26; i++) {
            const a = i * 2.4
            const d = Math.sqrt(i / 26) * r * (1 + lost * 1.9)
            const s = r * 0.42 * Math.max(0, 1 - lost * (1 + (i % 5) / 6))
            pen.fillStyle = i % 4 ? INK : '#fff'
            pen.fillRect(Math.cos(a) * d - s / 2, Math.sin(a) * d - s / 2, s, s)
          }
        } else {
          pen.fillStyle = INK
          pen.beginPath()
          pen.ellipse(0, 0, r * 0.62, r, 0, 0, 7)
          pen.fill()
          pen.fillStyle = '#fff'
          pen.beginPath()
          pen.moveTo(r * 0.6, -r * 0.22)
          pen.lineTo(r * 0.6, r * 0.22)
          pen.lineTo(0, 0)
          pen.fill()
          pen.fillStyle = '#4b4350'
          pen.beginPath()
          pen.arc(0, 0, r * 0.4, 0, 7)
          pen.fill()
        }
        pen.restore()
        if (present) {
          pen.font = FONT
          pen.fillStyle = INK
          pen.textAlign = 'center'
          const label = ['Observer', Math.min(w - 36, Math.max(36, X(it.x))), Y(it.y) - r - 9] as const
          // A pale edge keeps the word readable in front of a wall
          pen.strokeStyle = '#c9b8ff'
          pen.lineWidth = 5
          pen.lineJoin = 'round'
          pen.strokeText(...label)
          pen.fillText(...label)
        }
      }

      // You, with the torch
      pen.save()
      pen.translate(X(you.x), Y(you.y))
      pen.rotate(look)
      pen.fillStyle = INK
      pen.beginPath()
      pen.roundRect(scale * 0.2, scale * 0.24, scale * 0.75, scale * 0.24, 3)
      pen.fill()
      pen.fillStyle = '#fff'
      pen.strokeStyle = INK
      pen.lineWidth = 2
      pen.beginPath()
      pen.arc(0, 0, scale * 0.52, 0, 7)
      pen.fill()
      pen.stroke()
      pen.restore()
      pen.font = FONT
      pen.fillStyle = INK
      pen.textAlign = 'center'
      pen.textBaseline = 'middle'
      pen.fillText('You', X(you.x), Y(you.y) + 1)
    },
    move: (x, y) => void (want = Math.atan2(y - Y(you.y), x - X(you.x))),
    leave: () => {
      time = look / 0.55
      want = null
    },
    key(key) {
      const by = { ArrowLeft: -0.35, ArrowRight: 0.35 }[key]
      if (!by) return false
      want = (want ?? look) + by
      return true
    },
  }
}
