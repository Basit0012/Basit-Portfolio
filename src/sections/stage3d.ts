import {
  AmbientLight, AnimationMixer, Box3, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, Group, HemisphereLight, ImageBitmapLoader, LoopOnce, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, Quaternion, Scene, ShadowMaterial, Sphere, Sprite, SpriteMaterial, SRGBColorSpace, Texture, TextureLoader, Vector3, WebGLRenderer, type AnimationClip, type Object3D,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { Floats, Model } from '../content/data'
import { reflections } from '../lib/reflections'
import { noGraphicsCard, scrolling, settled } from '../lib/screen'

type Shown = { root: Group; radius: number; centre: Vector3; model: Model; step?: (seconds: number) => boolean; restart?: (end?: boolean) => void }

type Motion = NonNullable<Model['motion']>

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

/** Plays the movement a model brings along in its own file, once. */
function played(root: Object3D, clip: AnimationClip) {
  const mixer = new AnimationMixer(root)
  const action = mixer.clipAction(clip).setLoop(LoopOnce, 1)
  action.clampWhenFinished = true
  const restart = (end = false) => {
    action.reset().play()
    mixer.setTime(end ? clip.duration : 0)
  }
  restart()
  return {
    step(seconds: number) {
      if (action.paused) return false
      mixer.update(seconds)
      return true
    },
    restart,
  }
}

/** Something that moves, played back from Blender's own simulation: the place of every point, saved a few times a second. */
async function moving(motion: Motion & { file: string }) {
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
    }
    // Grass and pine needles are too small for the picture, so each point keeps its own colour
    else if (o.material.name === 'leaf') o.material = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide })
    else if (o.material.name === 'glass') o.material = new MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: easy ? 0.12 : 0.2, depthWrite: false, roughness: 0.04, envMapIntensity: 1.6 })
    // Rough all over, so there is nothing to mirror
    else if (easy || o.material.name === 'flat') o.material = new MeshBasicMaterial({ map: glow })
    // Cutlery and gold lines: mostly what they mirror, and a little of the saved light so they sit in the scene
    else if (/^(steel|gold)/.test(o.material.name)) o.material = new MeshStandardMaterial({ color: o.material.name.startsWith('gold') ? 0xe0a040 : 0xc4c6c8, metalness: 1, emissive: 0xffffff, emissiveMap: glow, emissiveIntensity: 0.3, envMapIntensity: 1.5, roughness: o.material.roughness })
    else o.material = new MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: glow, roughness: o.material.roughness })
  })
}

/** Smoke that keeps rising: soft puffs that drift up, grow and fade, each a little behind the one before. */
function smoke([x, y, z]: [number, number, number]) {
  const soft = document.createElement('canvas')
  soft.width = soft.height = 64
  const ink = soft.getContext('2d')!
  const fade = ink.createRadialGradient(32, 32, 0, 32, 32, 32)
  for (const [at, how] of [[0, 1], [0.35, 0.6], [0.7, 0.16], [1, 0]]) fade.addColorStop(at, `rgb(255 255 255 / ${how})`)
  ink.fillStyle = fade
  ink.fillRect(0, 0, 64, 64)
  const map = new CanvasTexture(soft)
  const puffs = Array.from({ length: 22 }, () => new Sprite(new SpriteMaterial({ map, color: 0xd9d6ea, transparent: true, depthWrite: false })))
  const cloud = new Group()
  cloud.name = 'smoke'
  cloud.position.set(x, y, z)
  cloud.add(...puffs)
  let time = 0
  const step = (seconds: number) => {
    time += seconds
    puffs.forEach((puff, i) => {
      const age = (time / 6 + i / puffs.length) % 1
      const sway = Math.sin(i * 2.4 + time * 0.5) * 0.12 * age
      puff.position.set(0.75 * age ** 1.6 + sway, 2.5 * age, sway * 0.6)
      puff.scale.setScalar(0.2 + 0.75 * age)
      puff.material.opacity = 0.34 * Math.min(1, age * 9) * (1 - age) ** 1.3
    })
    return true
  }
  step(0)
  return { cloud, step }
}

/** Every picture a model wears. */
function pictures(root: Object3D) {
  const all = new Set<Texture>()
  root.traverse((o) => {
    if (o instanceof Mesh) for (const m of [o.material].flat()) for (const worn of [m.map, m.emissiveMap, m.normalMap, m.roughnessMap]) if (worn) all.add(worn)
  })
  return all
}

/** How long a finished animation rests before it plays again, in milliseconds. */
const REST = 3000

/** Draws one model at a time into a canvas. It only draws when something moves and the stage is on screen. */
export function openStage(box: HTMLElement, { still, onReady }: { still: boolean; onReady: () => void }) {
  const easy = noGraphicsCard()
  const gl = new WebGLRenderer({ antialias: !easy, alpha: true, powerPreference: 'low-power' })
  gl.outputColorSpace = SRGBColorSpace
  gl.shadowMap.enabled = true
  gl.shadowMap.type = PCFShadowMap
  // Shadows are only drawn again when the model itself has moved, not when you look around it
  gl.shadowMap.autoUpdate = false
  let sharpness = easy ? 0.9 : Math.min(devicePixelRatio, 1.75)
  gl.setPixelRatio(sharpness)
  box.append(gl.domElement)

  const scene = new Scene()
  scene.environmentIntensity = 0.55
  const lights = easy
    ? void scene.add(new HemisphereLight(0xffffff, 0xb9b3a8, 1.5))
    : reflections(gl, new RoomEnvironment(), 0.04).then((texture) => void (scene.environment = texture))
  scene.add(new AmbientLight(0xffffff, 0.35))
  const sun = new DirectionalLight(0xfff4e2, 2.6)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(easy ? 512 : 1024)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 0.03
  scene.add(sun, sun.target)
  const floor = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.28 }))
  floor.receiveShadow = true
  scene.add(floor)
  const camera = new PerspectiveCamera(30, 1, 0.1, 400)

  const ready = new Map<string, Promise<Shown>>()
  let now: Shown | null = null
  let wanted: Shown | null = null
  let turn = 0
  let tilt = 0
  let spin = 0
  let arrive = 1
  let held = false
  let touched = false
  let seen = false
  let frame = 0
  let last = 0
  let slow = 0
  let again = 0

  const load = (model: Model) => {
    let shown = ready.get(model.id)
    if (!shown) {
      shown = (async () => {
        const root = new Group()
        const [solid, motion] = await Promise.all([model.file ? loader.loadAsync(model.file) : null, model.motion?.file ? moving({ ...model.motion, file: model.motion.file }) : null])
        if (solid && model.baked) await lit(solid.scene, model.baked, easy)
        const floats = model.motion?.floats
        if (solid) root.add(motion && floats ? motion.carry(solid.scene, floats) : solid.scene)
        root.traverse((o: Object3D) => {
          if (!(o instanceof Mesh)) return
          o.castShadow = o.receiveShadow = !model.baked
          // Without a graphics card there is no room to mirror, so metal would turn black
          if (easy && 'metalness' in o.material) o.material.metalness = 0
        })
        if (motion) {
          motion.mesh.rotation.x = model.motion?.stand ?? 0
          root.add(motion.mesh)
        }
        const rising = model.smoke && smoke(model.smoke)
        const own = solid?.animations[0]
        const plays = motion ?? (own && played(solid.scene, own))
        const size = new Box3()
        // The saved shadow reaches further than the model, so it doesn't count for the framing
        root.updateMatrixWorld(true)
        root.traverse((o) => void (o instanceof Mesh && o.name !== 'shadow' && size.expandByObject(o)))
        if (model.space) size.set(new Vector3(...model.space[0]), new Vector3(...model.space[1]))
        if (rising) root.add(rising.cloud)
        const ball = size.getBoundingSphere(new Sphere())
        return { root, model, radius: ball.radius, centre: ball.center, step: plays?.step ?? rising?.step, restart: plays?.restart }
      })()
      ready.set(model.id, shown)
      shown.catch(() => ready.delete(model.id))
    }
    return shown
  }

  const draw = () => {
    if (!now) return
    const { centre, radius, model } = now
    const wide = Math.min(1, camera.aspect / 1.25)
    const away = (radius * model.room) / Math.sin((camera.fov / 2) * (Math.PI / 180)) / wide
    const ease = 1 - (1 - Math.min(1, arrive)) ** 3
    const angle = model.from + turn - (1 - ease) * 0.9
    const height = Math.max(0.06, Math.min(1.3, model.height + tilt))
    camera.position.set(Math.sin(angle) * Math.cos(height), Math.sin(height), Math.cos(angle) * Math.cos(height)).multiplyScalar(away * (1.12 - 0.12 * ease)).add(centre)
    camera.lookAt(centre)
    const size = 0.86 + 0.14 * ease
    if (now.root.scale.x !== size) {
      now.root.scale.setScalar(size)
      gl.shadowMap.needsUpdate = true
    }
    gl.render(scene, camera)
  }

  const loop = (time: number) => {
    frame = 0
    if (!seen || !now) return
    // Without a graphics card: 24 pictures a second, and none while the page scrolls
    if (easy && last && (scrolling() || time - last < 40)) return void (frame = requestAnimationFrame(loop))
    const passed = Math.min(0.05, (time - last) / 1000 || 0.016)
    // A device that can't keep up gets a slightly softer picture instead of a jerky one
    if (last && time - last > (easy ? 60 : 26) && time - last < 200) slow++
    else slow = Math.max(0, slow - 0.5)
    if (slow > (easy ? 6 : 24) && sharpness > (easy ? 0.5 : 1)) {
      sharpness = Math.max(easy ? 0.5 : 1, sharpness * 0.75)
      gl.setPixelRatio(sharpness)
      slow = 0
    }
    last = time
    let moving = false
    if (arrive < 1) {
      arrive += passed / 0.9
      moving = true
    }
    if (now.step && (!still || touched)) {
      if (now.step(passed)) moving = gl.shadowMap.needsUpdate = true
      else if (!still && !again) again = window.setTimeout(restart, REST)
    }
    if (!held) {
      turn += spin * passed
      const cruise = still ? 0 : (now.model.cruise ?? 0.22)
      spin += (cruise - spin) * Math.min(1, passed * 2.4)
      if (Math.abs(spin) > 0.002) moving = true
    } else moving = true
    draw()
    if (moving) frame = requestAnimationFrame(loop)
    else last = 0
  }
  const wake = () => {
    if (!frame && seen && now) {
      last = 0
      frame = requestAnimationFrame(loop)
    }
  }

  /** Play the animation from the start. If it is off screen by then, it waits until it is seen again. */
  const restart = () => {
    clearTimeout(again)
    again = 0
    if (!seen) return
    now?.restart?.()
    gl.shadowMap.needsUpdate = true
    wake()
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = box
    if (!w || !h) return
    gl.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    draw()
  })
  resize.observe(box)

  let x = 0
  let y = 0
  let when = 0
  const down = (e: PointerEvent) => {
    if (e.button) return
    held = true
    x = e.clientX
    y = e.clientY
    when = e.timeStamp
    spin = 0
    box.setPointerCapture(e.pointerId)
    wake()
  }
  const move = (e: PointerEvent) => {
    if (!held) return
    const by = -(e.clientX - x) * 0.0085
    turn += by
    tilt += (e.clientY - y) * 0.005
    if (now) tilt = Math.max(0.06 - now.model.height, Math.min(1.3 - now.model.height, tilt))
    spin = Math.max(-7, Math.min(7, by / Math.max(0.008, (e.timeStamp - when) / 1000)))
    x = e.clientX
    y = e.clientY
    when = e.timeStamp
  }
  const up = (e: PointerEvent) => {
    if (held && e.timeStamp - when > 90) spin = 0
    held = false
    wake()
  }
  box.addEventListener('pointerdown', down)
  box.addEventListener('pointermove', move)
  box.addEventListener('pointerup', up)
  box.addEventListener('pointercancel', up)

  return {
    async show(model: Model) {
      const next = await load(model)
      wanted = next
      if (now === next) return
      // Pictures go to the graphics card and materials are prepared one step at a time, before the model is shown
      await lights
      await settled()
      await gl.compileAsync(next.root, camera, scene)
      for (const picture of pictures(next.root)) {
        await settled()
        gl.initTexture(picture)
      }
      await settled()
      if (wanted !== next || now === next) return
      clearTimeout(again)
      again = 0
      if (now) scene.remove(now.root)
      now = next
      turn = tilt = spin = 0
      arrive = still ? 1 : 0
      touched = false
      next.restart?.(still)
      scene.add(next.root)
      const { centre, radius } = next
      floor.position.y = new Box3().setFromObject(next.root).min.y - 0.002 * radius
      if (model.space) floor.position.y = model.space[0][1]
      floor.visible = !model.baked
      sun.position.copy(centre).add(new Vector3(-0.7, 1.5, 0.9).multiplyScalar(radius * 2))
      sun.target.position.copy(centre)
      const c = sun.shadow.camera
      c.left = c.bottom = -radius * 1.35
      c.right = c.top = radius * 1.35
      c.near = radius * 0.2
      c.far = radius * 7
      c.updateProjectionMatrix()
      gl.shadowMap.needsUpdate = true
      draw()
      onReady()
      wake()
    },
    /** Fetch a model before it is asked for. */
    warm: (model: Model) => void load(model).catch(() => {}),
    replay() {
      touched = true
      restart()
    },
    push(sideways: number, upward: number) {
      spin = still ? 0 : sideways * 2.4
      if (still) turn += sideways * 0.25
      tilt += upward * 0.12
      draw()
      wake()
    },
    visible(on: boolean) {
      seen = on
      if (on) wake()
    },
    close() {
      cancelAnimationFrame(frame)
      clearTimeout(again)
      resize.disconnect()
      gl.dispose()
      gl.domElement.remove()
    },
  }
}
export type Stage3D = ReturnType<typeof openStage>
