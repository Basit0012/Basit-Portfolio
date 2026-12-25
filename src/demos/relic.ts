/** The rules of Relic Dash, moved from C# to TypeScript line by line. Distances are in metres, as in the game. */

/** Scripts/Data/GameSettings.cs */
export const rules = { move: 6, patrol: 3.2, chase: 5.2, detect: 8, caught: 1.4, wait: 1.5, bob: 0.35, bobSpeed: 2 }

export type Spot = { x: number; z: number }
export const waypoints: Spot[] = [{ x: -15, z: 15 }, { x: 18, z: 22 }, { x: 20, z: -12 }, { x: -18, z: -15 }]
export const relics: Spot[] = [{ x: -24, z: 20 }, { x: 26, z: 16 }, { x: -6, z: -22 }]
export const pond = { x: -10, z: -4, radius: 5.6 }
export const trees: Spot[] = (
  [[-28, 20], [-20, 24], [-12, 26], [14, 26], [24, 24], [28, 4], [26, -6], [22, -14], [20, -22], [8, -24], [-18, -20], [-24, -14], [-26, -4], [6, 6], [-6, 8], [8, -4], [-22, 6], [16, -12]] as const
).map(([x, z]) => ({ x, z }))

// Ken Perlin's own table, which Mathf.PerlinNoise is built on
const table = [
  151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148, 247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33, 88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175,
  74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122, 60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25, 63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64,
  52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227, 47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9, 129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104,
  218, 246, 97, 228, 251, 34, 242, 193, 238, 210, 144, 12, 191, 179, 162, 241, 81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157, 184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93, 222, 114, 67, 29, 24, 72, 243, 141, 128, 195, 78, 66, 215, 61, 156, 180,
]
const at = (i: number) => table[i & 255]
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const slope = (hash: number, x: number, y: number) => {
  const h = hash & 15
  const u = h < 8 ? x : y
  const v = h < 4 ? y : h === 12 || h === 14 ? x : 0
  return (h & 1 ? -u : u) + (h & 2 ? -v : v)
}
export function perlin(x: number, y: number) {
  const X = Math.floor(x)
  const Y = Math.floor(y)
  x -= X
  y -= Y
  const u = fade(x)
  const v = fade(y)
  const a = at(X) + Y
  const b = at(X + 1) + Y
  const n = mix(mix(slope(at(at(a)), x, y), slope(at(at(b)), x - 1, y), u), mix(slope(at(at(a + 1)), x, y - 1), slope(at(at(b + 1)), x - 1, y - 1), u), v)
  return Math.min(1, Math.max(0, (n + 0.69) / 1.483))
}

export const GRID = 129
export const SPAN = 120
/** Where grid line i sits in the world. */
export const toWorld = (i: number) => (i / (GRID - 1) - 0.5) * SPAN

/** ProceduralTerrainGenerator.GenerateProceduralTerrain: three layers of noise, lower toward the edge, with a hollow for the pond. */
export function terrain(seed: number, layers: readonly boolean[]) {
  const heights = new Float32Array(GRID * GRID)
  const offX = (seed * 17.371) % 1000
  const offZ = (seed * 29.839) % 1000
  const middle = (GRID - 1) / 2
  for (let z = 0; z < GRID; z++) {
    for (let x = 0; x < GRID; x++) {
      const sx = x * 0.035 + offX
      const sz = z * 0.035 + offZ
      const hills = layers[0] ? perlin(sx, sz) : 0
      const ridges = layers[1] ? perlin(sx * 2.3 + 13.5, sz * 2.3 + 13.5) * 0.45 : 0
      const crags = layers[2] ? perlin(sx * 5.1 + 37.1, sz * 5.1 + 37.1) * 0.18 : 0
      const noise = (hills + ridges + crags) / 1.63

      const out = Math.min(1, Math.hypot(x - middle, z - middle) / (middle * 0.92))
      const falloff = (1 - out) ** 2.4
      const flat = mix(0.25, 1, out * out * (3 - 2 * out)) // Mathf.SmoothStep(0.25f, 1f, out)
      let y = 2 + noise * 12 * flat

      const toPond = Math.hypot(toWorld(x) - pond.x, toWorld(z) - pond.z)
      if (toPond < 5.8) y = Math.max(0.2, y - Math.cos((toPond / 5.8) * Math.PI * 0.5) * 1.6)
      heights[z * GRID + x] = y * falloff
    }
  }
  return heights
}

export type Branch = 'catch' | 'chase' | 'patrol'

/** EnemyBTController's tree: a selector that tries to catch, then to chase, then falls back to its patrol. */
export class Guardian {
  x = waypoints[0].x
  z = waypoints[0].z
  facing = 0
  moving = false
  branch: Branch = 'patrol'
  private goal = 1
  private waited = 0
  private waiting = false

  tick(you: Spot, dt: number): Branch {
    const away = Math.hypot(you.x - this.x, you.z - this.z)
    this.moving = false
    if (away <= rules.caught) this.branch = 'catch'
    else if (away <= rules.detect) {
      this.branch = 'chase'
      this.walk(you, rules.chase, dt)
    } else {
      this.branch = 'patrol'
      this.patrol(dt)
    }
    return this.branch
  }

  private patrol(dt: number) {
    if (this.waiting) {
      this.waited += dt
      if (this.waited < rules.wait) return
      this.waiting = false
      this.waited = 0
      this.goal = (this.goal + 1) % waypoints.length
    }
    const to = waypoints[this.goal]
    if (Math.hypot(to.x - this.x, to.z - this.z) <= 0.5) this.waiting = true
    else this.walk(to, rules.patrol, dt)
  }

  private walk(to: Spot, speed: number, dt: number) {
    this.moving = true
    step(this, to, speed * dt)
  }

  reset() {
    Object.assign(this, waypoints[2], { goal: 3, waiting: false, waited: 0, branch: 'patrol' })
  }
}

type Walker = Spot & { facing: number }

/** Moves toward a point, turning smoothly, and goes around the pond and the trees. */
export function step(who: Walker, to: Spot, far: number) {
  const dx = to.x - who.x
  const dz = to.z - who.z
  const away = Math.hypot(dx, dz)
  if (away < 0.05) return
  const go = Math.min(far, away)
  who.x += (dx / away) * go
  who.z += (dz / away) * go
  const turn = Math.atan2(dx, dz) - who.facing
  who.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.16
  around(who, pond, pond.radius + 0.9, go)
  for (const t of trees) around(who, t, 1, go)
}

function around(who: Spot, thing: Spot, room: number, go: number) {
  const dx = who.x - thing.x
  const dz = who.z - thing.z
  const away = Math.hypot(dx, dz) || 0.01
  if (away >= room) return
  // Out to the edge, and a little along it, so nobody gets stuck walking straight at something
  who.x = thing.x + (dx / away) * room - (dz / away) * go * 0.7
  who.z = thing.z + (dz / away) * room + (dx / away) * go * 0.7
}
