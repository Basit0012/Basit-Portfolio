/** Puts every part in its place and writes the model, small enough for a web page. Run by build.py. */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { MeshoptEncoder as encoder } from 'meshoptimizer'

const [work, out] = process.argv.slice(2)
const places = JSON.parse(readFileSync(join(work, 'places.json')))
const read = (name, Type) => {
  const file = readFileSync(join(work, name))
  return new Type(file.buffer.slice(file.byteOffset, file.byteOffset + file.length))
}
await encoder.ready

const packed = ['EXT_meshopt_compression', 'KHR_mesh_quantization']
const model = {
  asset: { version: '2.0', generator: 'scripts/controller' }, extensionsUsed: packed, extensionsRequired: packed,
  scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], accessors: [], bufferViews: [],
  buffers: [{ byteLength: 0 }, { byteLength: 0, extensions: { EXT_meshopt_compression: { fallback: true } } }],
  // The page gives them their real look, these only name them
  materials: ['white', 'black', 'rubber', 'clear', 'mark', 'light', 'cube'].map((name) => ({ name })),
}

const pieces = []
let written = 0
let unpacked = 0
const pad = () => {
  const spare = (4 - (written % 4)) % 4
  pieces.push(Buffer.alloc(spare))
  written += spare
}
function view(data, count, byteStride, mode, target, filter) {
  const small = encoder.encodeGltfBuffer(data, count, byteStride, mode)
  pad()
  model.bufferViews.push({
    buffer: 1, byteOffset: unpacked, byteLength: count * byteStride, ...(mode === 'ATTRIBUTES' && { byteStride }), target,
    extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: written, byteLength: small.length, byteStride, mode, count, ...(filter && { filter }) } },
  })
  unpacked = Math.ceil((unpacked + count * byteStride) / 4) * 4
  pieces.push(Buffer.from(small))
  written += small.length
  return model.bufferViews.length - 1
}
const accessor = (it) => model.accessors.push(it) - 1

const sizes = {}
/** Adds a part's mesh. Its points are stored as whole numbers, so its size goes on the node instead. */
function mesh(name, material, pivot = [0, 0, 0]) {
  const points = read(`${name}.thin.points`, Float32Array)
  const normals = read(`${name}.thin.normals`, Float32Array)
  const triangles = read(`${name}.thin.triangles`, Uint32Array)
  const [map, count] = encoder.reorderMesh(triangles, true, true)
  const size = points.reduce((most, v, i) => Math.max(most, Math.abs(v - pivot[i % 3])), 0)
  const whole = new Int16Array(count * 4)
  const facing = new Float32Array(count * 4)
  const min = [1, 1, 1].map(() => Infinity)
  const max = min.map(() => -Infinity)
  map.forEach((to, from) => {
    if (to === 0xffffffff) return
    for (let i = 0; i < 3; i++) {
      const v = (whole[to * 4 + i] = Math.round(((points[from * 3 + i] - pivot[i]) / size) * 32767))
      min[i] = Math.min(min[i], v)
      max[i] = Math.max(max[i], v)
      facing[to * 4 + i] = normals[from * 3 + i]
    }
  })
  const wide = count > 65535
  const index = wide ? triangles : Uint16Array.from(triangles)
  const attributes = {
    POSITION: accessor({ bufferView: view(new Uint8Array(whole.buffer), count, 8, 'ATTRIBUTES', 34962), componentType: 5122, normalized: true, count, type: 'VEC3', min, max }),
    NORMAL: accessor({ bufferView: view(encoder.encodeFilterOct(facing, count, 4, 8), count, 4, 'ATTRIBUTES', 34962, 'OCTAHEDRAL'), componentType: 5120, normalized: true, count, type: 'VEC3' }),
  }
  const indices = accessor({ bufferView: view(new Uint8Array(index.buffer), index.length, wide ? 4 : 2, 'TRIANGLES', 34963), componentType: wide ? 5125 : 5123, count: index.length, type: 'SCALAR' })
  model.meshes.push({ name, primitives: [{ attributes, indices, material: model.materials.findIndex((m) => m.name === material) }] })
  sizes[name] = [model.meshes.length - 1, size]
}

const node = (it) => model.nodes.push(it) - 1
const top = (it) => model.scenes[0].nodes.push(node(it))
const leaf = (part, mirrored, more) => {
  const [at, size] = sizes[part]
  return node({ name: `${part}-mesh`, mesh: at, scale: [mirrored ? -size : size, size, size], ...more })
}
const times = ([ax, ay, az, aw], [bx, by, bz, bw]) => [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz]
/** A turn, from three axes. None of them turns halfway round, so this short form is enough. */
const turned = (m) => {
  const w = Math.sqrt(1 + m[0][0] + m[1][1] + m[2][2]) / 2
  return [(m[2][1] - m[1][2]) / (4 * w), (m[0][2] - m[2][0]) / (4 * w), (m[1][0] - m[0][1]) / (4 * w), w]
}
/** Puts parts on the curved front, so many millimetres from the middle of a place there. */
function place(name, where, [x, y, z], degrees, children) {
  const { axes, at } = places[where]
  const half = (degrees * Math.PI) / 360
  top({ name, translation: axes.map((a, i) => at[i] + a[0] * x + a[1] * y + a[2] * z), rotation: times(turned(axes), [0, 0, Math.sin(half), Math.cos(half)]), children })
}

const body = { shell: 'white', core: 'black', touch: 'white', glow: 'light' }
for (const [name, material] of Object.entries(body)) {
  mesh(name, material)
  top({ name, children: [leaf(name)] })
}
mesh('bumper', 'black')
top({ name: 'rb', children: [leaf('bumper')] })
top({ name: 'lb', children: [leaf('bumper', true)] })
const hinge = [52.6, 34, -13]
mesh('trigger', 'black', hinge)
top({ name: 'rt', translation: hinge, children: [leaf('trigger')] })
top({ name: 'lt', translation: [-hinge[0], hinge[1], hinge[2]], children: [leaf('trigger', true)] })

mesh('button', 'clear')
for (const [name, mark, x, y] of [['y', 'triangle', 0, 11.2], ['b', 'circle', 11.2, 0], ['a', 'cross', 0, -11.2], ['x', 'square', -11.2, 0]]) {
  mesh(mark, 'mark')
  place(name, 'face', [x, y, 0], 0, [leaf('button'), leaf(mark)])
}
mesh('key', 'clear')
for (const [name, degrees] of [['up', 0], ['left', 90], ['down', 180], ['right', -90]]) place(name, 'cross', [0, 0, 0], degrees, [leaf('key')])
mesh('little', 'clear')
place('back', 'back', [0, 0, 0], 7.5, [leaf('little')])
place('start', 'start', [0, 0, 0], -7.5, [leaf('little')])
mesh('home', 'black')
mesh('tile', 'cube')
const tiles = Array.from({ length: 9 }, (_, i) => leaf('tile', false, { name: `tile${i}`, translation: [((i % 3) - 1) * 3.05, (1 - Math.floor(i / 3)) * 3.05, -0.1] }))
place('home', 'home', [0, 0, 0], 0, [leaf('home'), ...tiles])
mesh('mute', 'light')
place('mute', 'mute', [0, 0, 0], 0, [leaf('mute')])
mesh('cap', 'rubber')
for (const stick of ['ls', 'rs']) place(stick, stick, [0, 0, -9.5], 0, [leaf('cap')])

pad()
model.buffers[0].byteLength = written
model.buffers[1].byteLength = unpacked
let text = Buffer.from(JSON.stringify(model))
text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, ' ')])
const head = Buffer.alloc(20)
head.write('glTF')
head.writeUInt32LE(2, 4)
head.writeUInt32LE(28 + text.length + written, 8)
head.writeUInt32LE(text.length, 12)
head.write('JSON', 16)
const next = Buffer.alloc(8)
next.writeUInt32LE(written, 0)
next.write('BIN\0', 4)
writeFileSync(out, Buffer.concat([head, text, next, ...pieces]))
console.log(`${out}: ${Math.round((28 + text.length + written) / 1024)} KB`)
