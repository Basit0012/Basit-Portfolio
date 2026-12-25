import {
  BufferAttribute, BufferGeometry, Color, Group, ImageBitmapLoader, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Quaternion, SRGBColorSpace, Texture, TextureLoader, Vector3, type Object3D,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import type { Floats, Model } from './data'

type Shown = { root: Group; radius: number; centre: Vector3; model: Model; step?: (seconds: number) => boolean; restart?: (end?: boolean) => void }

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

type Head = {
  points: number
  frames: number
  fps: number
  loop: boolean
  /** 16: every frame saved in full. 8: the first frame in full, and small steps away from it. */
  bits: 8 | 16
  scale: number
  delta?: number
  uv: boolean
  groups: { count: number; colour: [number, number, number]; rough: number; material?: string }[]
}

/**
 * Lets an object ride on moving water. Each frame it finds the flat plane that best fits the water around the object,
 * then lifts and tilts the object with it.
 */
function float(object: Object3D, { centre: [cx, cy, cz], reach, lift }: Floats, place: Float32Array) {
  const floater = new Group()
  object.position.set(-cx, -cy, -cz)
  floater.add(object)
  // Points that can come near it. The sides and the floor of the block of water are left out.
  const near = Array.from({ length: place.length / 3 }, (_, i) => i).filter((i) => Math.hypot(place[i * 3] - cx, place[i * 3 + 2] - cz) < reach * 1.6 && place[i * 3 + 1] > -4.5)
  const up = new Vector3(0, 1, 0)
  const normal = new Vector3()
  const lean = new Quaternion()
  const ride = () => {
    let [n, x, z, y, xx, zz, xz, xy, zy] = [0, 0, 0, 0, 0, 0, 0, 0, 0]
    for (const i of near) {
      const px = place[i * 3] - cx
      const py = place[i * 3 + 1]
      const pz = place[i * 3 + 2] - cz
      // Water further out counts less, so nothing jumps when a point drifts in or out
      const w = Math.max(0, 1 - (px * px + pz * pz) / (reach * reach)) ** 2
      n += w
      x += w * px
      z += w * pz
      y += w * py
      xx += w * px * px
      zz += w * pz * pz
      xz += w * px * pz
      xy += w * px * py
      zy += w * pz * py
    }
    ;[x, z, y] = [x / n, z / n, y / n]
    ;[xx, zz, xz, xy, zy] = [xx / n - x * x, zz / n - z * z, xz / n - x * z, xy / n - x * y, zy / n - z * y]
    const det = xx * zz - xz * xz
    const a = (xy * zz - zy * xz) / det
    const b = (zy * xx - xy * xz) / det
    floater.position.set(cx, y - a * x - b * z + lift, cz)
    floater.quaternion.copy(lean.setFromUnitVectors(up, normal.set(-a, 1, -b).normalize()))
  }
  return { floater, ride }
}

/** Something that moves, played back from Blender's own simulation: the place of every point, saved a few times a second. */
async function moving(motion: NonNullable<Model['motion']>) {
  const [data, picture] = await Promise.all([
    fetch(motion.file).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(motion.file)))),
    motion.picture ? new TextureLoader().loadAsync(motion.picture) : null,
  ])
  let at = 4 + new Uint32Array(data, 0, 1)[0]
  const head: Head = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, at - 4)))
  const { points, frames, fps, loop, bits, scale } = head
  const n = points * 3
  const corners = head.groups.reduce((sum, g) => sum + g.count, 0)
  const index = new Uint16Array(data, at, corners)
  at += 2 * (corners + (corners % 2))

  const shape = new BufferGeometry()
  const place = new BufferAttribute(new Float32Array(n), 3)
  shape.setAttribute('position', place)
  shape.setIndex(new BufferAttribute(index, 1))
  if (head.uv) {
    shape.setAttribute('uv', new BufferAttribute(new Uint16Array(data, at, points * 2), 2, true))
    at += points * 4
  }
  const first = new Int16Array(data, at, n)
  const track = bits === 16 ? new Int16Array(data, at, n * frames) : new Int8Array(data, at + n * 2, n * frames)
  const size = 1 / (bits === 16 ? scale : head.delta!)

  let from = 0
  const skins = head.groups.map((g, i) => {
    shape.addGroup(from, g.count, i)
    from += g.count
    const pictured = picture && g.material === motion.pictureOn
    if (pictured) Object.assign(picture, { colorSpace: SRGBColorSpace, flipY: false, anisotropy: 4 })
    return new MeshStandardMaterial({ color: pictured ? 0xffffff : new Color(...g.colour), map: pictured ? picture : null, roughness: g.rough })
  })
  const mesh = new Mesh(shape, skins)
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false

  let ride: (() => void) | undefined
  let time = 0
  const frame = (f: number) => (loop ? (f + frames) % frames : Math.max(0, Math.min(frames - 1, f))) * n
  const show = () => {
    const f = loop ? (time * fps) % frames : Math.min(frames - 1, time * fps)
    const whole = Math.floor(f)
    const t = f - whole
    const [a, b, c, d] = [frame(whole - 1), frame(whole), frame(whole + 1), frame(whole + 2)]
    // A smooth curve through the saved frames, so a few a second still look fluid
    const t2 = t * t
    const t3 = t2 * t
    const wa = (-t3 + 2 * t2 - t) / 2 * size
    const wb = (3 * t3 - 5 * t2 + 2) / 2 * size
    const wc = (-3 * t3 + 4 * t2 + t) / 2 * size
    const wd = (t3 - t2) / 2 * size
    const to = place.array
    const whole16 = bits === 16
    for (let i = 0; i < n; i++) to[i] = (whole16 ? 0 : first[i] / scale) + track[a + i] * wa + track[b + i] * wb + track[c + i] * wc + track[d + i] * wd
    ride?.()
    place.needsUpdate = true
    shape.computeVertexNormals()
  }
  show()
  return {
    mesh,
    /** Put something on the water. */
    carry(object: Object3D, floats: Floats) {
      const it = float(object, floats, place.array as Float32Array)
      ride = it.ride
      show()
      return it.floater
    },
    step(seconds: number) {
      if (!loop && time * fps >= frames - 1) return false
      time += seconds
      show()
      return true
    },
    /** Jump to the start, or to the end for people who asked for less motion. */
    restart: (end = false) => {
      time = end && !loop ? frames / fps : 0
      show()
    },
  }
}

/**
 * Puts light that was worked out in Blender on a model. The browser only adds the reflections, which move as you turn it.
 * The pictures are unpacked in the background. Without a graphics card they are half the size and the reflections are left out.
 */
async function lit(root: Object3D, { light, shadow }: NonNullable<Model['baked']>, easy: boolean) {
  const picture = async (file: string, size: number) => {
    const loader = new ImageBitmapLoader().setOptions({ colorSpaceConversion: 'none', premultiplyAlpha: 'none', ...(easy && { resizeWidth: size, resizeHeight: size, resizeQuality: 'high' }) })
    return Object.assign(new Texture(await loader.loadAsync(file)), { colorSpace: SRGBColorSpace, flipY: false, anisotropy: easy ? 1 : 8, needsUpdate: true })
  }
  const [glow, dark] = await Promise.all([picture(light, 1024), picture(shadow, 512)])
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    if (o.material.name === 'shadow') {
      o.material = new MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false })
      o.name = 'shadow'
    } else if (easy) o.material = new MeshBasicMaterial({ map: glow })
    else o.material = new MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: glow, roughness: o.material.roughness })
  })
}

/** Every picture a model wears. */
function pictures(root: Object3D) {
  const all = new Set<Texture>()
  root.traverse((o) => {
    if (o instanceof Mesh) for (const m of [o.material].flat()) for (const worn of [m.map, m.emissiveMap, m.normalMap, m.roughnessMap]) if (worn) all.add(worn)
  })
  return all
}
