// Draws the game controller on the Games page and saves it as a Rive file: node scripts/controller.mjs
// Rive files are normally drawn in Rive's own editor. This writes the same format by hand, from
// https://github.com/rive-app/rive-runtime (MIT), so every number of the drawing can be read and changed here.
import { writeFileSync } from 'node:fs'
import { spots } from '../src/sections/spots.ts'

const type = {
  backboard: 23, artboard: 1, node: 2, shape: 3, ellipse: 4, rectangle: 7, path: 16, corner: 5, bend: 6, fill: 20, stroke: 24, colour: 18,
  animation: 31, keyedObject: 25, keyedProperty: 26, key: 30,
  machine: 53, number: 56, layer: 57, any: 62, entry: 63, exit: 64, transition: 65, blend: 76, blendPose: 75,
}
// Name: [number in the format, how it is written]
const field = {
  name: [4, 'text'], parentId: [5, 'uint'], x: [13, 'float'], y: [14, 'float'], rotation: [15, 'float'], scaleX: [16, 'float'], scaleY: [17, 'float'], opacity: [18, 'float'],
  artWidth: [7, 'float'], artHeight: [8, 'float'], width: [20, 'float'], height: [21, 'float'], cornerRadiusTL: [31, 'float'], linkCornerRadius: [164, 'bool'],
  closed: [32, 'bool'], px: [24, 'float'], py: [25, 'float'], inRotation: [84, 'float'], inDistance: [85, 'float'], outRotation: [86, 'float'], outDistance: [87, 'float'],
  colour: [37, 'colour'], thickness: [47, 'float'],
  animationName: [55, 'text'], fps: [56, 'uint'], duration: [57, 'uint'], objectId: [51, 'uint'], propertyKey: [53, 'uint'], frame: [67, 'uint'], value: [70, 'float'],
  inputName: [138, 'text'], start: [140, 'float'], stateToId: [151, 'uint'], inputId: [167, 'uint'], animationId: [165, 'uint'], at: [166, 'float'], flags: [536, 'uint'],
}

const bytes = []
const uint = (n) => {
  do {
    bytes.push((n & 127) | (n > 127 ? 128 : 0))
    n >>>= 7
  } while (n)
}
const write = {
  uint,
  bool: (v) => bytes.push(v ? 1 : 0),
  float: (v) => bytes.push(...new Uint8Array(new Float32Array([v]).buffer)),
  colour: (hex) => bytes.push(...new Uint8Array(new Uint32Array([0xff000000 + parseInt(hex.slice(1), 16)]).buffer)),
  text: (v) => {
    const t = new TextEncoder().encode(v)
    uint(t.length)
    bytes.push(...t)
  },
}
const put = (kind, values = {}) => {
  uint(type[kind])
  for (const [name, v] of Object.entries(values)) {
    const [number, how] = field[name]
    uint(number)
    write[how](v)
  }
  uint(0)
}

// The drawing. Everything on the artboard gets a number, in the order it is written. What is written first lies on top.
let count = 0
const add = (kind, parentId, values) => {
  put(kind, count ? { parentId, ...values } : values)
  return count++
}
const group = (parent, x = 0, y = 0, more) => add('node', parent, { x, y, ...more })
const paint = (shape, colour, line) => add('colour', add(line ? 'stroke' : 'fill', shape, line ? { thickness: line } : {}), { colour })
const round = (parent, x, y, size, colour, { line, ...more } = {}) => {
  const shape = add('shape', parent, { x, y, ...more })
  add('ellipse', shape, { width: size, height: size })
  paint(shape, colour, line)
  return shape
}
const box = (parent, x, y, width, height, corner, colour, more = {}) => {
  const shape = add('shape', parent, { x, y, ...more })
  add('rectangle', shape, { width, height, linkCornerRadius: true, cornerRadiusTL: corner })
  paint(shape, colour)
  return shape
}
/** A smooth outline from points of [x, y, handle in x, y, handle out x, y]. */
const outline = (parent, points, colour) => {
  const shape = add('shape', parent, {})
  const path = add('path', shape, { closed: true })
  for (const [px, py, ix, iy, ox, oy] of points) {
    add('bend', path, {
      px, py,
      inRotation: Math.atan2(iy - py, ix - px), inDistance: Math.hypot(ix - px, iy - py),
      outRotation: Math.atan2(oy - py, ox - px), outDistance: Math.hypot(ox - px, oy - py),
    })
  }
  paint(shape, colour)
}

/** Straight strokes, for the letters on the buttons. */
const strokes = (parent, lines, colour) => {
  const shape = add('shape', parent, {})
  for (const { closed = false, points } of lines) {
    const path = add('path', shape, { closed })
    for (const [px, py] of points) add('corner', path, { px, py })
  }
  paint(shape, colour, 4)
}
const letters = {
  a: [{ points: [[-7, 9], [0, -9], [7, 9]] }, { points: [[-4.5, 3.5], [4.5, 3.5]] }],
  b: [{ closed: true, points: [[-5, -8], [2.5, -8], [5, -5.5], [5, -2.5], [3, -0.5], [6, 2], [6, 5.5], [3.5, 8], [-5, 8]] }, { points: [[-5, -0.5], [3, -0.5]] }],
  x: [{ points: [[-6.5, -9], [6.5, 9]] }, { points: [[6.5, -9], [-6.5, 9]] }],
  y: [{ points: [[-7, -9], [0, 0.5], [7, -9]] }, { points: [[0, 0.5], [0, 9]] }],
}

const black = '#0b0b0d'
const rim = '#2b2b32'
const grey = '#3d3d47'
const white = '#ffffff'

bytes.push(...new TextEncoder().encode('RIVE'))
uint(7)
uint(0)
uint(0)
uint(0)
put('backboard')
add('artboard', 0, { name: 'Controller', artWidth: 800, artHeight: 480 })

const pad = group(0, 400, 232)
/** What moves for each input: { input: [[object, property, value at rest, value when fully pressed]] } */
const moves = {}

for (const [input, x, y] of [['ls', ...spots.ls], ['rs', ...spots.rs]]) {
  const cap = group(pad, x, y)
  const press = group(cap)
  const lit = round(press, 0, 0, 66, '#ffd400', { line: 5, opacity: 0 })
  round(press, 0, 0, 58, rim)
  round(press, 0, 0, 84, grey)
  round(pad, x, y, 112, rim, { line: 4 })
  round(pad, x, y, 112, '#000000')
  const [across, down] = input === 'ls' ? ['lx', 'ly'] : ['rx', 'ry']
  moves[across] = [[cap, 'x', x - 21, x + 21]]
  moves[down] = [[cap, 'y', y - 21, y + 21]]
  moves[input] = [[press, 'scaleX', 1, 0.86], [press, 'scaleY', 1, 0.86], [lit, 'opacity', 0, 1]]
}
moves.lx.push([pad, 'rotation', -0.045, 0.045])
moves.ly.push([pad, 'y', 227, 237])

for (const [input, colour] of [['a', '#00a859'], ['b', '#e3122b'], ['x', '#1449f0'], ['y', '#ffd400']]) {
  const [x, y] = spots[input]
  const button = group(pad, x, y)
  const ring = round(button, 0, 0, 50, white, { line: 5, opacity: 0 })
  strokes(button, letters[input], input === 'y' ? black : white)
  round(button, 0, 0, 48, colour)
  round(pad, x, y, 58, '#000000')
  moves[input] = [[button, 'scaleX', 1, 0.82], [button, 'scaleY', 1, 0.82], [ring, 'opacity', 0, 1]]
}

const [crossX, crossY] = spots.cross
for (const [input, dx, dy] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]]) {
  const lit = box(pad, crossX + dx * 30, crossY + dy * 30, dx ? 36 : 30, dy ? 36 : 30, 6, '#ff6b00', { opacity: 0 })
  moves[input] = [[lit, 'opacity', 0, 1]]
}
box(pad, crossX, crossY, 96, 34, 8, grey)
box(pad, crossX, crossY, 34, 96, 8, grey)
round(pad, crossX, crossY, 116, '#000000')

for (const input of ['back', 'start']) {
  const [x, y] = spots[input]
  const lit = box(pad, x, y, 30, 14, 7, white, { opacity: 0 })
  box(pad, x, y, 30, 14, 7, grey)
  moves[input] = [[lit, 'opacity', 0, 1]]
}

// The badge is one side of my cube
const badge = group(pad, 0, -66)
const side = ['#ff6b00', '#ffffff', '#1449f0', '#ffd400', '#e3122b', '#00a859', '#ffffff', '#ff6b00', '#ffd400']
side.forEach((colour, i) => box(badge, ((i % 3) - 1) * 15, (Math.floor(i / 3) - 1) * 15, 13, 13, 2.5, colour))
moves.turn = [[badge, 'rotation', 0, Math.PI * 2]]

const half = [
  // x, y, handle before, handle after, going clockwise from the top middle
  [112, -122, 60, -122, 150, -122],
  [214, -146, 172, -148, 292, -142],
  [346, 44, 326, -58, 368, 138],
  [316, 214, 376, 208, 250, 220],
  [176, 104, 232, 126, 152, 95],
  [90, 96, 120, 96, 40, 96],
]
outline(pad, [...half, ...half.toReversed().map(([x, y, ix, iy, ox, oy]) => [-x, y, -ox, oy, -ix, iy])], black)

for (const [input, trigger, s] of [['lb', 'lt', -1], ['rb', 'rt', 1]]) {
  const [bx, by] = spots[input]
  const [tx, ty] = spots[trigger]
  const bumper = group(pad, bx, by, { rotation: s * 0.06 })
  const litB = box(bumper, 0, 0, 150, 44, 20, white, { opacity: 0 })
  box(bumper, 0, 0, 150, 44, 20, grey)
  const pull = group(pad, tx, ty, { rotation: s * 0.1 })
  const litT = box(pull, 0, 0, 78, 64, 20, white, { opacity: 0 })
  box(pull, 0, 0, 78, 64, 20, rim)
  moves[input] = [[bumper, 'y', by, by + 8], [litB, 'opacity', 0, 1]]
  moves[trigger] = [[pull, 'y', ty, ty + 16], [litT, 'opacity', 0, 1]]
}

// Two still poses for each input, and one layer that blends between them
const poses = Object.entries(moves)
poses.forEach(([input, parts]) => {
  for (const side of [2, 3]) {
    put('animation', { animationName: `${input} ${side === 2 ? 'from' : 'to'}`, fps: 60, duration: 1 })
    for (const part of parts) {
      put('keyedObject', { objectId: part[0] })
      put('keyedProperty', { propertyKey: field[part[1]][0] })
      put('key', { frame: 0, value: part[side] })
    }
  }
})
put('machine', { animationName: 'Play' })
for (const [input] of poses) put('number', { inputName: input, start: 0 })
poses.forEach(([input], i) => {
  put('layer', { inputName: input })
  put('any')
  put('exit')
  put('entry')
  put('transition', { stateToId: 3 })
  put('blend', { inputId: i, flags: 2 }) // 2: start from the drawing each time, so half pressed is exactly half way
  put('blendPose', { animationId: i * 2, at: /^[lr][xy]$/.test(input) ? -1 : 0 })
  put('blendPose', { animationId: i * 2 + 1, at: 1 })
})

writeFileSync(new URL('../public/media/controller.riv', import.meta.url), new Uint8Array(bytes))
console.log(`public/media/controller.riv, ${bytes.length} bytes, ${count} parts, ${poses.length} inputs`)
