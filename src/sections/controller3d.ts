import {
  BackSide, BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, HemisphereLight, ImageBitmapLoader, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  NeutralToneMapping, NoColorSpace, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, SphereGeometry, SRGBColorSpace, Texture, Vector3, WebGLRenderer, type Object3D,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { reflections } from '../lib/reflections'
import { noGraphicsCard, scrolling, settled } from '../lib/screen'

/** What is held down and how far, by name: buttons and triggers 0 to 1, sticks (lx, ly, rx, ry) -1 to 1. */
export type Held = Record<string, number>

const CALM = new Color('#1f6bff')
/** The light bar takes the colour of the symbol you press. */
const colours: Record<string, Color> = { y: new Color('#00c96b'), b: new Color('#ff2338'), a: new Color('#2f7dff'), x: new Color('#ff4fb4'), home: new Color('#ffd400') }
/** The home button is my Rubik's cube, not a logo. */
const cube = ['#ff6b00', '#ffffff', '#1449f0', '#ffd400', '#e3122b', '#00a859', '#ffffff', '#ff6b00', '#ffd400']
/** Millimetres each one travels when it is pressed. */
const travel: Record<string, number> = { a: 1.7, b: 1.7, x: 1.7, y: 1.7, up: 1.2, down: 1.2, left: 1.2, right: 1.2, back: 0.7, start: 0.7, home: 0.6, touch: 0.45, ls: 1.4, rs: 1.4 }
/** What you can press: how near a click has to be, and where its middle is from the point it moves around. In millimetres. */
const targets: Record<string, [reach: number, middle: [number, number, number]]> = {
  ...Object.fromEntries(['a', 'b', 'x', 'y', 'back', 'start', 'home'].map((n) => [n, [7, [0, 0, 2]]])),
  ...Object.fromEntries(['up', 'down', 'left', 'right'].map((n) => [n, [7, [0, 11, 2]]])),
  ls: [13, [0, 0, 15]], rs: [13, [0, 0, 15]], lb: [13, [-53, 46, -5]], rb: [13, [53, 46, -5]], lt: [12, [0, 19, 3]], rt: [12, [0, 19, 3]],
}
/** What the baked picture covers, in millimetres. */
const [WIDE, TALL, UP] = [172, 172 * (1548 / 2048), 1]

/** A photo studio around the controller, seen only as reflections: soft boxes above and beside it, and the yellow of the page below. */
function studio() {
  const room = new Scene()
  room.add(new Mesh(new SphereGeometry(60, 32, 16), new MeshBasicMaterial({ side: BackSide, color: new Color(0.46, 0.46, 0.47) })))
  const box = (at: [number, number, number], size: [number, number], power: number, tint = 0xffffff) => {
    const lamp = new Mesh(new BoxGeometry(size[0], size[1], 0.1), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(power) }))
    lamp.position.set(...at)
    lamp.lookAt(0, 0, 0)
    room.add(lamp)
  }
  box([-6, 27, 17], [40, 9], 11)
  box([31, 9, 12], [5, 34], 8)
  box([-32, 4, 9], [5, 36], 7)
  box([-9, 15, 36], [22, 5], 5)
  box([0, -4, 42], [60, 26], 0.8)
  box([0, 14, -30], [44, 10], 5)
  box([0, -36, 6], [70, 40], 0.9, 0xffd23a)
  return room
}

/** Adds what was worked out in Blender: shadow in every gap, and the light bar shining on the plastic beside it. With a fine grain, as moulded plastic has. */
function finish(material: MeshStandardMaterial, baked: Texture, shine: { value: Color }, grown: { value: number }, grain: number) {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { baked: { value: baked }, shine, grown })
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float grown;\nvarying vec3 vSpot;\nvarying float vFront;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFront = normal.z;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSpot = transformed * length(modelMatrix[0].xyz) / grown;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D baked;
        uniform vec3 shine;
        varying vec3 vSpot;
        varying float vFront;
        float speck(vec3 p) { return fract(sin(dot(floor(p), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float near = 1.0 - smoothstep(0.12, 0.4, length(fwidth(vSpot)));
        roughnessFactor = clamp(roughnessFactor + (speck(vSpot * 5.0) - 0.5) * ${grain.toFixed(2)} * near, 0.05, 1.0);`)
      .replace('#include <aomap_fragment>', `
        vec2 spot = vec2(vSpot.x / ${WIDE.toFixed(1)} + 0.5, 0.5 - (vSpot.y - ${UP.toFixed(1)}) / ${TALL.toFixed(3)});
        float facing = smoothstep(-0.05, 0.25, vFront);
        float dark = mix(1.0, texture2D(baked, vec2(spot.x, spot.y * 0.5)).r, facing);
        float lit = texture2D(baked, vec2(spot.x, 0.5 + spot.y * 0.5)).r * facing;
        reflectedLight.indirectDiffuse *= dark;
        reflectedLight.directDiffuse *= mix(1.0, dark, 0.7);
        reflectedLight.indirectSpecular *= smoothstep(0.0, 0.75, dark);
        reflectedLight.directSpecular *= smoothstep(0.0, 0.75, dark);
        totalEmissiveRadiance += shine * lit * (0.05 + diffuseColor.rgb) * 0.75;`)
  }
}

/** The soft shadow the controller throws below itself. */
function shade() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const pen = c.getContext('2d')!
  const soft = pen.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let i = 0; i <= 10; i++) soft.addColorStop(i / 10, `rgba(60,36,0,${(0.5 * (1 - i / 10) ** 2.1).toFixed(3)})`)
  pen.fillStyle = soft
  pen.fillRect(0, 0, 128, 128)
  const flat = new Mesh(new PlaneGeometry(150, 17), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }))
  flat.position.set(0, -64, -30)
  return flat
}

/**
 * The controller in 3D. I modelled it from formulas (scripts/controller), and it moves the way a real one does.
 * It only draws while something moves and it is on screen.
 */
export async function openController(canvas: HTMLCanvasElement, still: boolean) {
  const [file, picture] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/media/3d/controller.glb'),
    new ImageBitmapLoader().setOptions({ colorSpaceConversion: 'none', premultiplyAlpha: 'none' }).loadAsync('/media/3d/controller-light.webp'),
  ])
  await settled()
  const easy = noGraphicsCard()
  const gl = new WebGLRenderer({ canvas, antialias: !easy, alpha: true, powerPreference: 'low-power' })
  gl.outputColorSpace = SRGBColorSpace
  gl.toneMapping = NeutralToneMapping
  gl.toneMappingExposure = 0.92
  gl.shadowMap.enabled = !easy
  gl.shadowMap.type = PCFShadowMap
  let sharpness = easy ? 0.75 : Math.min(devicePixelRatio, 2)
  gl.setPixelRatio(sharpness)

  const scene = new Scene()
  const camera = new PerspectiveCamera(19, 5 / 3, 100, 1200)
  camera.position.set(0, 0, 398)
  const sun = new DirectionalLight(0xfff6e8, easy ? 2.2 : 1.5)
  sun.position.set(-70, 150, 170)
  Object.assign(sun.shadow.camera, { left: -95, right: 95, top: 80, bottom: -80, near: 60, far: 420 })
  sun.shadow.mapSize.setScalar(2048)
  sun.shadow.radius = 4
  sun.shadow.normalBias = 0.5
  sun.shadow.intensity = 0.75
  sun.castShadow = !easy
  scene.add(sun)
  if (easy) scene.add(new HemisphereLight(0xffffff, 0xd8a93a, 1.9))
  else {
    scene.environment = await reflections(gl, studio(), 0.025)
    scene.environmentIntensity = 0.62
  }

  const baked = Object.assign(new Texture(picture), { colorSpace: NoColorSpace, flipY: false, anisotropy: easy ? 1 : 8, needsUpdate: true })
  const shine = { value: CALM.clone() }
  const grown = { value: 1 }
  const bar = new MeshBasicMaterial({ toneMapped: false })
  const plain = (color: number, roughness: number, grain: number) => {
    const m = new MeshStandardMaterial({ color, roughness })
    finish(m, baked, shine, grown, grain)
    return m
  }
  const white = plain(0xeeeff2, 0.44, 0.3)
  const pad = plain(0xe8e9ed, 0.38, 0.45)
  const black = plain(0x141418, 0.34, 0.25)
  const satin = new MeshStandardMaterial({ color: 0x17171b, roughness: 0.36 })
  black.envMapIntensity = satin.envMapIntensity = 2
  const rubber = new MeshStandardMaterial({ color: 0x1a1a1e, roughness: 0.55, envMapIntensity: 1.7 })
  const clear = new MeshPhysicalMaterial({ color: 0xc9ccd3, roughness: 0.3, clearcoat: easy ? 0 : 1, clearcoatRoughness: 0.06 })
  const marks: Record<string, MeshStandardMaterial> = {}

  const whole = new Group()
  whole.add(...file.scene.children)
  const parts: Record<string, Object3D> = {}
  whole.traverse((o) => {
    if (o.name && !o.name.endsWith('-mesh')) parts[o.name] = o
    if (!(o instanceof Mesh)) return
    const owner = o.parent!.name
    const kind = o.name.replace('-mesh', '')
    o.castShadow = o.receiveShadow = !easy
    if (kind.startsWith('tile')) o.material = new MeshPhysicalMaterial({ color: cube[+kind.slice(4)], roughness: 0.32, clearcoat: easy ? 0 : 0.6 })
    else if (o.material.name === 'mark') o.material = marks[owner] = new MeshStandardMaterial({ color: 0x3a3d44, roughness: 0.35, emissive: colours[owner], emissiveIntensity: 0 })
    else if (kind === 'glow') Object.assign(o, { material: bar, castShadow: false })
    else if (kind === 'mute') o.material = satin
    else if (kind === 'touch') o.material = pad
    else o.material = ({ white, black: kind === 'core' ? black : satin, rubber, clear } as Record<string, MeshStandardMaterial>)[o.material.name] ?? satin
  })
  scene.add(whole)
  const ground = shade()
  scene.add(ground)

  const home = new Map(Object.entries(parts).map(([name, o]) => [name, { at: o.position.clone(), turn: o.quaternion.clone(), out: new Vector3(0, 0, 1).applyQuaternion(o.quaternion) }]))
  const goal: Held = {}
  const now: Held = {}
  const look = { yaw: 0, pitch: 0, wantYaw: 0, wantPitch: 0, dragYaw: 0, dragPitch: 0, held: false, spin: 0 }
  const paint = CALM.clone()
  let party = 0
  let arrive = still ? 1 : 0
  let clock = 0
  let seen = false
  let frame = 0
  let last = 0
  let slow = 0
  let quiet = 0

  /** Puts every part where it belongs right now. */
  const pose = () => {
    for (const [name, far] of Object.entries(travel)) {
      const { at, out } = home.get(name)!
      parts[name].position.copy(at).addScaledVector(out, -far * (now[name] ?? 0))
    }
    for (const [name, x, y] of [['ls', 'lx', 'ly'], ['rs', 'rx', 'ry']]) {
      parts[name].quaternion.copy(home.get(name)!.turn)
      parts[name].rotateY((now[x] ?? 0) * 0.34).rotateX((now[y] ?? 0) * 0.34)
    }
    for (const name of ['lb', 'rb']) parts[name].position.y = home.get(name)!.at.y - 1.5 * (now[name] ?? 0)
    for (const name of ['lt', 'rt']) parts[name].rotation.x = -0.3 * (now[name] ?? 0)
    for (const name of Object.keys(marks)) marks[name].emissiveIntensity = 1.5 * (now[name] ?? 0)
    const come = 1 - (1 - arrive) ** 4
    const press = ((now.rt ?? 0) - (now.lt ?? 0)) * 0.05
    whole.rotation.set(0.14 + look.pitch + look.dragPitch, look.yaw + look.dragYaw + press + look.spin - (1 - come) * 2.6, 0)
    whole.position.y = 7 + (1 - come) * 18
    grown.value = 0.8 + 0.2 * come
    whole.scale.setScalar(grown.value)
    const side = Math.abs(Math.cos(whole.rotation.y))
    ground.scale.set((0.45 + 0.55 * side) * (0.7 + 0.3 * come), 1, 1)
    bar.color.copy(paint).multiplyScalar(1.15).lerp(new Color(1, 1, 1), 0.34)
    shine.value.copy(paint).multiplyScalar(1.6)
  }
  const draw = () => {
    pose()
    gl.render(scene, camera)
  }

  const step = (time: number) => {
    frame = 0
    if (!seen) return
    if (easy && last && (scrolling() || time - last < 40)) return void (frame = requestAnimationFrame(step))
    const dt = Math.min(0.05, (time - last) / 1000 || 0.016)
    if (last && time - last > (easy ? 70 : 26) && time - last < 200) slow++
    else slow = Math.max(0, slow - 0.5)
    if (slow > 20 && sharpness > (easy ? 0.5 : 1)) {
      sharpness = Math.max(easy ? 0.5 : 1, sharpness * 0.75)
      gl.setPixelRatio(sharpness)
      slow = 0
    }
    last = time
    clock += dt
    let moving = false
    const ease = (from: number, to: number, speed: number) => {
      if (Math.abs(to - from) < 0.0008) return to
      moving = true
      return from + (to - from) * (1 - Math.exp(-dt * speed))
    }
    for (const name of new Set([...Object.keys(goal), ...Object.keys(now)])) now[name] = ease(now[name] ?? 0, goal[name] ?? 0, /^[lr][xy]$/.test(name) ? 15 : (goal[name] ?? 0) > (now[name] ?? 0) ? 38 : 17)
    look.yaw = ease(look.yaw, look.wantYaw, 6)
    look.pitch = ease(look.pitch, look.wantPitch, 6)
    if (!look.held) {
      look.dragYaw = ease(look.dragYaw, 0, 3.2)
      look.dragPitch = ease(look.dragPitch, 0, 3.2)
    }
    look.spin = ease(look.spin, 0, 2.2)
    if (arrive < 1) {
      arrive = Math.min(1, arrive + dt / 1.5)
      moving = true
    }
    const pressed = Object.keys(colours).filter((n) => (goal[n] ?? 0) > 0.3).pop()
    const want = pressed ? colours[pressed] : CALM
    if (party > 0) {
      party -= dt
      paint.setHSL((clock * 0.9) % 1, 1, 0.5)
      moving = true
    } else {
      const far = Math.abs(paint.r - want.r) + Math.abs(paint.g - want.g) + Math.abs(paint.b - want.b)
      if (far > 0.004) {
        paint.lerp(want, 1 - Math.exp(-dt * (pressed ? 22 : 3)))
        moving = true
      } else paint.copy(want)
    }
    draw()
    quiet = moving || look.held ? 0 : quiet + 1
    // Drawing stops when nothing has moved for a moment
    if (quiet < 4) frame = requestAnimationFrame(step)
    else last = 0
  }
  const wake = () => {
    quiet = 0
    if (frame || !seen) return
    last = 0
    frame = requestAnimationFrame(step)
  }

  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    gl.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    draw()
  }
  const size = new ResizeObserver(fit)
  pose()
  await settled()
  await gl.compileAsync(scene, camera)
  await settled()
  gl.initTexture(baked)
  size.observe(canvas)

  const spot = new Vector3()
  return {
    goal,
    wake,
    /** Which button is at this place on the page, if any. */
    at(x: number, y: number) {
      const box = canvas.getBoundingClientRect()
      const scale = box.height / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z) // pixels in a millimetre
      let best = ''
      let least = 1
      whole.updateMatrixWorld()
      for (const [name, [far, middle]] of Object.entries(targets)) {
        parts[name].localToWorld(spot.set(...middle))
        spot.project(camera)
        const off = Math.hypot(box.left + (spot.x + 1) / 2 * box.width - x, box.top + (1 - spot.y) / 2 * box.height - y) / Math.max(far * scale, 15) // a fingertip at least
        if (off < least) [best, least] = [name, off]
      }
      if (best) return best
      const [px, py] = [(x - box.left - box.width / 2) / scale, (box.top + box.height / 2 - y) / scale]
      return Math.abs(px) < 30 && py > 12 && py < 46 ? 'touch' : ''
    },
    /** Leans towards the pointer. Both go from -1 to 1. */
    lean(x: number, y: number) {
      look.wantYaw = still ? 0 : x * 0.42
      look.wantPitch = still ? 0 : y * 0.26
      wake()
    },
    drag(x: number, y: number) {
      look.dragYaw += x
      look.dragPitch = MathUtils.clamp(look.dragPitch + y, -0.9, 0.9)
      wake()
    },
    hold(on: boolean) {
      look.held = on
      if (on) return
      look.dragYaw = MathUtils.euclideanModulo(look.dragYaw + Math.PI, Math.PI * 2) - Math.PI // back the short way
      wake()
    },
    /** A full turn, with every colour in the light bar. */
    cheer() {
      if (!still) look.spin = Math.PI * 4
      party = still ? 0 : 3
      wake()
    },
    visible(on: boolean) {
      seen = on
      if (on) wake()
    },
    close() {
      cancelAnimationFrame(frame)
      seen = false
      size.disconnect()
      gl.dispose()
    },
  }
}
export type Controller3D = Awaited<ReturnType<typeof openController>>
