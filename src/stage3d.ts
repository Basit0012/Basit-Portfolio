import { Group, Quaternion, Vector3, type Object3D } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import type { Floats, Model } from './data'

type Shown = { root: Group; radius: number; centre: Vector3; model: Model; step?: (seconds: number) => boolean; restart?: (end?: boolean) => void }

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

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
