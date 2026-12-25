/** Keeps only the triangles you would notice. Run by build.py. */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { MeshoptSimplifier as simplifier } from 'meshoptimizer'

const work = process.argv[2]
/** How many triangles each part may have. */
const budget = {
  shell: 44000, core: 34000, touch: 5000, glow: 3200, bumper: 2600, trigger: 3000, button: 1500, key: 1300, little: 700, home: 700, mute: 400, cap: 9000,
  triangle: 420, circle: 560, cross: 420, square: 420, tile: 300,
}
const read = (name, Type) => {
  const file = readFileSync(join(work, name))
  return new Type(file.buffer.slice(file.byteOffset, file.byteOffset + file.length))
}

await simplifier.ready
for (const [name, triangles] of Object.entries(budget)) {
  const points = read(`${name}.points`, Float32Array)
  const normals = read(`${name}.normals`, Float32Array)
  const [thin] = simplifier.simplifyWithAttributes(read(`${name}.triangles`, Uint32Array), points, 3, normals, 3, [0.55, 0.55, 0.55], null, triangles * 3, 0.03, [])
  const [map, count] = simplifier.compactMesh(thin)
  const kept = new Float32Array(count * 3)
  map.forEach((to, from) => to !== 0xffffffff && kept.set(points.subarray(from * 3, from * 3 + 3), to * 3))
  writeFileSync(join(work, `${name}.thin.points`), kept)
  writeFileSync(join(work, `${name}.thin.triangles`), thin)
}
