import { FONT, INK, type MakeSketch } from './sketch'

type Point = [x: number, y: number]

/** Where the seven gates stand in Magma Ridge's scene, seen from above, in metres. */
const gates: Point[] = [[110, 68], [175, 52], [280, 135], [255, 275], [180, 290], [115, 255], [72, 195]]
const [LEFT, RIGHT, BOTTOM, TOP] = [44, 306, 28, 314]

/** SplineRoute.CatmullRom */
const curve = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)

/** SplineRoute.GetPoint with isLoop on. t counts gates: 1.5 is halfway from the second to the third. */
function onRoute(t: number): Point {
  const n = gates.length
  const i = Math.floor(t)
  const f = t - i
  const [a, b, c, d] = [-1, 0, 1, 2].map((k) => gates[(((i + k) % n) + n) % n])
  return [curve(a[0], b[0], c[0], d[0], f), curve(a[1], b[1], c[1], d[1], f)]
}

/** The 4x4 as it is set up in Unity: weight in kilograms, and each wheel's spring, damper and travel. */
const car = { mass: 1450, spring: 35000, damper: 3500, travel: 0.22, wheel: 0.42, axle: 1.45 }
/** How fast it drives, in metres a second. */
const PACE = 7
const bumps = (x: number) => 0.13 * Math.sin(x * 0.9) + 0.09 * Math.sin(x * 2.1 + 1) + 0.16 * Math.max(0, Math.sin(x * 0.21)) ** 6

/** The route from above, and the same car from the side on its springs. */
export const route: MakeSketch = (pen, say) => {
  let at = 0
  let far = 0
  let held = -1
  let near = -1
  let touched = false
  let last = -1
  let place = { scale: 1, x: 0, y: 0 }
  // The body on two axles: height, tilt, and how fast each is changing
  const rest = car.travel - (car.mass * 9.81) / (4 * car.spring)
  const body = { y: rest, tilt: 0, dy: 0, dt: 0 }

  const toScreen = ([x, y]: Point): Point => [place.x + (x - LEFT) * place.scale, place.y + (TOP - y) * place.scale]
  const find = (x: number, y: number) => {
    let best = -1
    let gap = 26
    gates.forEach((g, i) => {
      const [gx, gy] = toScreen(g)
      const d = Math.hypot(gx - x, gy - y)
      if (d < gap) [best, gap] = [i, d]
    })
    return best
  }

  const springs = (dt: number) => {
    const inertia = car.mass * 1.6
    for (const part of [dt / 4, dt / 4, dt / 4, dt / 4]) {
      far += PACE * part
      let force = -car.mass * 9.81
      let twist = 0
      for (const side of [-1, 1]) {
        const x = far + side * car.axle
        const rise = (bumps(x + 0.05) - bumps(x - 0.05)) * 10 * PACE
        const pressed = car.travel - (body.y + side * car.axle * body.tilt - bumps(x))
        if (pressed <= 0) continue // the wheel is in the air
        // Past the end of its travel the spring meets the bump stop
        const stop = Math.max(0, pressed - car.travel) * 160000
        const push = Math.max(0, 2 * (car.spring * Math.min(pressed, car.travel) + car.damper * (rise - body.dy - side * car.axle * body.dt)) + stop)
        force += push
        twist += push * side * car.axle
      }
      body.dy += (force / car.mass) * part
      body.dt += (twist / inertia) * part
      body.y += body.dy * part
      body.tilt += body.dt * part
    }
  }

  const side = (w: number, top: number, h: number) => {
    const m = Math.min(h / 3.7, w / 9)
    const base = top + h - m * 0.55
    const X = (x: number) => w / 2 + x * m
    const Y = (y: number) => base - y * m
    pen.beginPath()
    pen.moveTo(0, top + h)
    for (let px = 0; px <= w + 4; px += 4) pen.lineTo(px, Y(bumps(far + (px - w / 2) / m)))
    pen.lineTo(w, top + h)
    pen.fillStyle = INK
    pen.fill()

    const wheels = [-1, 1].map((s) => {
      const mount = body.y + s * car.axle * body.tilt
      const drop = Math.min(car.travel, Math.max(0, mount - bumps(far + s * car.axle)))
      return { x: s * car.axle, y: mount - drop + car.wheel, top: mount + car.wheel + 0.52 }
    })
    // Springs, drawn wider than life so you can see them work
    pen.lineWidth = 2
    pen.strokeStyle = INK
    for (const s of wheels) {
      pen.beginPath()
      for (let i = 0; i <= 8; i++) pen.lineTo(X(s.x + (i % 8 === 0 ? 0 : i % 2 ? 0.13 : -0.13)), Y(s.y + ((s.top - s.y) * i) / 8))
      pen.stroke()
    }
    pen.save()
    pen.translate(X(0), Y(body.y + car.wheel + 0.5))
    pen.rotate(-body.tilt)
    pen.scale(m, m)
    pen.beginPath()
    pen.moveTo(-2.1, 0)
    pen.lineTo(-2.1, -0.95)
    pen.lineTo(-1.95, -1.5)
    pen.lineTo(0.35, -1.5)
    pen.lineTo(0.85, -0.85)
    pen.lineTo(2.1, -0.72)
    pen.lineTo(2.2, 0)
    pen.closePath()
    pen.fillStyle = '#fff'
    pen.fill()
    pen.lineWidth = 2 / m
    pen.lineJoin = 'round'
    pen.stroke()
    pen.beginPath()
    pen.rect(-1.7, -1.3, 0.85, 0.48)
    pen.moveTo(-0.6, -1.3)
    pen.lineTo(0.22, -1.3)
    pen.lineTo(0.56, -0.82)
    pen.lineTo(-0.6, -0.82)
    pen.closePath()
    pen.fillStyle = INK
    pen.fill()
    pen.restore()
    for (const s of wheels) {
      pen.beginPath()
      pen.arc(X(s.x), Y(s.y), car.wheel * m, 0, 7)
      pen.fillStyle = INK
      pen.fill()
      pen.save()
      pen.translate(X(s.x), Y(s.y))
      pen.rotate(far / car.wheel)
      pen.beginPath()
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5
        pen.moveTo(0, 0)
        pen.lineTo(Math.cos(a) * car.wheel * m * 0.62, Math.sin(a) * car.wheel * m * 0.62)
      }
      pen.strokeStyle = '#ff9d5c'
      pen.stroke()
      pen.restore()
      pen.strokeStyle = INK
    }
  }

  return {
    frame(dt, w, h) {
      const mapH = h * 0.7
      const scale = Math.min(w / (RIGHT - LEFT), mapH / (TOP - BOTTOM))
      place = { scale, x: (w - (RIGHT - LEFT) * scale) / 2, y: (mapH - (TOP - BOTTOM) * scale) / 2 }

      // The curve
      const path = new Path2D()
      for (let i = 0; i <= gates.length * 24; i++) path.lineTo(...toScreen(onRoute(i / 24)))
      pen.lineJoin = pen.lineCap = 'round'
      pen.strokeStyle = 'rgb(23 23 26 / .16)'
      pen.lineWidth = 24
      pen.stroke(path)
      pen.strokeStyle = INK
      pen.lineWidth = 1.4
      pen.setLineDash([5, 6])
      pen.stroke(path)
      pen.setLineDash([])

      // The straight lines between gates, to show what the curve does to them
      if (held >= 0 || near >= 0) {
        pen.globalAlpha = 0.4
        pen.beginPath()
        gates.forEach((g) => pen.lineTo(...toScreen(g)))
        pen.closePath()
        pen.stroke()
        pen.globalAlpha = 1
      }

      // Drive at an even speed however far apart the gates are
      const [x, y] = onRoute(at)
      const [nx, ny] = onRoute(at + 0.01)
      const pace = Math.hypot(nx - x, ny - y) / 0.01
      at = (at + (34 / Math.max(12, pace)) * dt) % gates.length
      const passed = Math.floor(at)
      if (passed !== last) say(`Gate ${(last = passed) + 1} of 7`)

      gates.forEach((g, i) => {
        const [gx, gy] = toScreen(g)
        const big = i === held || i === near
        pen.beginPath()
        pen.arc(gx, gy, big ? 16 : 13, 0, 7)
        pen.fillStyle = i === passed ? INK : '#fff'
        pen.fill()
        pen.lineWidth = 1.6
        pen.stroke()
        pen.fillStyle = i === passed ? '#fff' : INK
        pen.font = FONT
        pen.textAlign = 'center'
        pen.textBaseline = 'middle'
        pen.fillText(String(i + 1), gx, gy + 1)
      })
      const [cx, cy] = toScreen([x, y])
      pen.save()
      pen.translate(cx, cy)
      pen.rotate(Math.atan2(-(ny - y), nx - x))
      pen.fillStyle = INK
      for (const [wx, wy] of [[-9, -9], [5, -9], [-9, 6], [5, 6]]) pen.fillRect(wx, wy, 6, 3)
      pen.beginPath()
      pen.roundRect(-13, -7, 26, 14, 4)
      pen.fillStyle = '#fff'
      pen.fill()
      pen.stroke()
      pen.fillStyle = INK
      pen.fillRect(3, -5, 4, 10)
      pen.restore()

      springs(dt)
      side(w, mapH, h - mapH)
      if (!touched) {
        pen.font = FONT
        pen.textAlign = 'center'
        pen.fillStyle = INK
        pen.fillText('Drag a gate', ...toScreen([178, 172]))
      }
    },
    move(x, y) {
      near = find(x, y)
      pen.canvas.style.cursor = held >= 0 ? 'grabbing' : near >= 0 ? 'grab' : ''
      if (held < 0) return
      touched = true
      gates[held] = [
        Math.min(RIGHT - 14, Math.max(LEFT + 14, LEFT + (x - place.x) / place.scale)),
        Math.min(TOP - 14, Math.max(BOTTOM + 14, TOP - (y - place.y) / place.scale)),
      ]
    },
    down: (x, y) => (held = find(x, y)) >= 0,
    up: () => void (held = -1),
    leave: () => void (near = -1),
  }
}
