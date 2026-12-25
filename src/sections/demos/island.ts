import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DodecahedronGeometry, DoubleSide, Group,
  HemisphereLight, IcosahedronGeometry, InstancedMesh, LineBasicMaterial, LineLoop, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, NeutralToneMapping, Object3D, PCFShadowMap,
  PerspectiveCamera, Plane, PointLight, Quaternion, Raycaster, RingGeometry, Scene, ShaderMaterial, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { noGraphicsCard, scrolling, settled } from '../../lib/screen'
import { Guardian, GRID, perlin, pond, relics, rules, SPAN, step, terrain, toWorld, trees, type Branch, type Spot } from './relic'

export type View = 'ground' | 'guardian' | 'water' | 'relics'
export type News = { branch: Branch; found: number }

const srgb = (r: number, g: number, b: number) => new Color().setRGB(r, g, b, SRGBColorSpace)
const MOON = new Vector3(-0.72, 0.5, -0.4).normalize()
/** The land is cut to a circle here, just past the last trees. */
const EDGE = 37
const moonlight = new Color(0.78, 0.88, 1.05)

const place = /* glsl */ `varying vec3 vPlace; varying vec3 vNormalW;`
const finish = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`

/** PondWaterShader.shader, from HLSL to GLSL. */
const water = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      _Time: { value: 0 },
      _DeepColor: { value: srgb(0.02, 0.12, 0.18) }, _ShallowColor: { value: srgb(0.08, 0.38, 0.35) }, _FoamColor: { value: srgb(0.4, 0.6, 0.65) },
      _WaveSpeed: { value: 1.6 }, _WaveFreq: { value: 2.4 }, _WaveHeight: { value: 0.035 }, _Smoothness: { value: 0.94 }, _FresnelPower: { value: 3.5 },
      lightDir: { value: MOON }, lightColor: { value: moonlight },
    },
    vertexShader: /* glsl */ `
      uniform float _Time, _WaveSpeed, _WaveFreq, _WaveHeight;
      ${place}
      void main() {
        vec3 p = position;
        float time = _Time * _WaveSpeed;
        float wave = sin(time + p.x * _WaveFreq) * cos(time * 0.75 + p.z * _WaveFreq * 1.2);
        float wave2 = sin(time * 1.3 - (p.x + p.z) * _WaveFreq * 0.8) * 0.5;
        p.y += (wave + wave2) * _WaveHeight;
        vPlace = (modelMatrix * vec4(p, 1.0)).xyz;
        vNormalW = vec3(0.0, 1.0, 0.0);
        gl_Position = projectionMatrix * viewMatrix * vec4(vPlace, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float _Time, _WaveSpeed, _WaveFreq, _Smoothness, _FresnelPower;
      uniform vec3 _DeepColor, _ShallowColor, _FoamColor, lightDir, lightColor;
      ${place}
      void main() {
        float time = _Time * _WaveSpeed;
        float rippleX = cos(time + vPlace.x * _WaveFreq * 2.0) * 0.15;
        float rippleZ = sin(time * 0.9 + vPlace.z * _WaveFreq * 2.0) * 0.15;
        vec3 n = normalize(vNormalW + vec3(rippleX, 0.0, rippleZ));
        vec3 viewDir = normalize(cameraPosition - vPlace);
        float fresnel = pow(1.0 - clamp(dot(n, viewDir), 0.0, 1.0), _FresnelPower);
        float NdotL = clamp(dot(n, lightDir), 0.0, 1.0);
        float NdotH = clamp(dot(n, normalize(lightDir + viewDir)), 0.0, 1.0);
        float specular = pow(NdotH, _Smoothness * 128.0) * _Smoothness;
        float blend = clamp(fresnel * 0.6 + rippleX * 0.5 + 0.3, 0.0, 1.0);
        vec3 lit = mix(_DeepColor, _ShallowColor, blend) * (lightColor * (NdotL * 0.7 + 0.3)) + lightColor * specular * 1.5;
        lit += _FoamColor * fresnel * 0.4;
        gl_FragColor = vec4(lit, mix(mix(0.88, 0.65, blend), 0.95, fresnel));
        ${finish}
      }`,
  })

/** RelicPulsingShader.shader, from HLSL to GLSL, with the numbers saved in its material. */
const relicGlow = () =>
  new ShaderMaterial({
    uniforms: {
      _Time: { value: 0 },
      _BaseColor: { value: srgb(0.08, 0.02, 0.12) }, _EmissionColor: { value: new Color(0.1, 2.5, 3.8) }, _RimColor: { value: new Color(0.4, 0.8, 1) },
      _PulseSpeed: { value: 2.4 }, _PulseMin: { value: 1.8 }, _PulseMax: { value: 5.2 }, _RimPower: { value: 2.8 },
      lightDir: { value: MOON }, lightColor: { value: moonlight },
      /** The game's camera is brighter than this page. This is the exposure that lets the pulse show. */
      exposure: { value: 0.042 },
    },
    vertexShader: /* glsl */ `
      ${place}
      void main() {
        vec4 p = modelMatrix * vec4(position, 1.0);
        vPlace = p.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      uniform float _Time, _PulseSpeed, _PulseMin, _PulseMax, _RimPower, exposure;
      uniform vec3 _BaseColor, _EmissionColor, _RimColor, lightDir, lightColor;
      ${place}
      void main() {
        vec3 n = normalize(vNormalW);
        vec3 viewDir = normalize(cameraPosition - vPlace);
        vec3 light = lightColor * clamp(dot(n, lightDir), 0.0, 1.0) + vec3(0.12, 0.15, 0.2);
        float pulse = 0.5 + 0.5 * sin(_Time * _PulseSpeed);
        vec3 emission = _EmissionColor * mix(_PulseMin, _PulseMax, pulse);
        float fresnel = pow(1.0 - clamp(dot(n, viewDir), 0.0, 1.0), _RimPower);
        vec3 rim = _RimColor * fresnel * 2.0;
        gl_FragColor = vec4(_BaseColor * light + emission * exposure + rim, 1.0);
        ${finish}
      }`,
  })

function glowPicture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(32, 32, 4, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,.55)')
  g.addColorStop(0.4, 'rgba(255,255,255,.14)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 64, 64)
  return new CanvasTexture(c)
}

const paint = (colour: number) => new MeshLambertMaterial({ color: colour })

/** The blocky people of the game: a box for each part, with legs and arms that swing. */
function person({ skin, shirt, legs, hair, tall }: { skin: number; shirt: number; legs: number; hair: number; tall: number }) {
  const root = new Group()
  const part = (w: number, h: number, d: number, x: number, y: number, colour: number, hang = false) => {
    const box = new BoxGeometry(w, h, d)
    if (hang) box.translate(0, -h / 2, 0)
    const m = new Mesh(box, paint(colour))
    m.position.set(x, y, 0)
    m.castShadow = true
    root.add(m)
    return m
  }
  part(0.95, 0.85, 0.5, 0, 1.2, shirt)
  part(0.72, 0.6, 0.66, 0, 1.94, skin)
  part(0.8, 0.26, 0.76, 0, 2.26, hair)
  const limbs = [part(0.4, 0.8, 0.44, -0.25, 0.8, legs, true), part(0.4, 0.8, 0.44, 0.25, 0.8, legs, true), part(0.27, 0.8, 0.36, 0.62, 1.58, skin, true), part(0.27, 0.8, 0.36, -0.62, 1.58, skin, true)]
  root.scale.setScalar(tall)
  return {
    root,
    walk(time: number, moving: boolean) {
      limbs.forEach((l, i) => (l.rotation.x = moving ? Math.sin(time * 9 + (i % 2) * Math.PI) * 0.7 : l.rotation.x * 0.8))
    },
  }
}

/** The island of Relic Dash. It only draws while it is on screen. */
export function openIsland(box: HTMLElement, { still, onNews, onReady }: { still: boolean; onNews: (n: News) => void; onReady: () => void }) {
  const easy = noGraphicsCard()
  const gl = new WebGLRenderer({ antialias: !easy, alpha: true, powerPreference: 'low-power' })
  gl.toneMapping = NeutralToneMapping
  gl.shadowMap.enabled = true
  gl.shadowMap.type = PCFShadowMap
  let sharpness = easy ? 0.75 : Math.min(devicePixelRatio, 1.5)
  gl.setPixelRatio(sharpness)
  box.append(gl.domElement)

  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.5, 400)
  scene.add(new HemisphereLight(0xa9c8ea, 0x3a4650, 1.35))
  const moon = new DirectionalLight(0xdbe7ff, 3.6)
  moon.position.copy(MOON).multiplyScalar(70)
  moon.castShadow = true
  moon.shadow.mapSize.setScalar(easy ? 512 : 1024)
  Object.assign(moon.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 20, far: 130 })
  moon.shadow.normalBias = 0.05
  scene.add(moon)

  // The ground. Unity's z points away from the camera and Three's points toward it, so z is flipped everywhere.
  let seed = 42
  let layers: readonly boolean[] = [true, true, true]
  /** The game's hollow is shallow, so it is dug a little deeper here to show the whole pond. The water sits just under the lowest shore. */
  const dug = () => {
    const h = terrain(seed, layers)
    let shore = 99
    const near = (reach: number, use: (i: number, far: number) => void) => {
      for (let z = 0; z < GRID; z++) for (let x = 0; x < GRID; x++) {
        const far = Math.hypot(toWorld(x) - pond.x, toWorld(z) - pond.z)
        if (far < reach) use(z * GRID + x, far)
      }
    }
    near(pond.radius + 1.6, (i, far) => far > pond.radius + 0.5 && (shore = Math.min(shore, h[i])))
    near(pond.radius + 0.4, (i, far) => (h[i] = Math.min(h[i], shore - 0.3 - 0.9 * Math.max(0, 1 - far / pond.radius))))
    return h
  }
  let from = dug()
  let to = from
  const now = from.slice()
  let morph = 1
  const land = new BufferGeometry()
  const points = new BufferAttribute(new Float32Array(GRID * GRID * 3), 3)
  const tints = new BufferAttribute(new Float32Array(GRID * GRID * 3), 3)
  land.setAttribute('position', points)
  land.setAttribute('color', tints)
  const index: number[] = []
  const inside = (x: number, z: number) => Math.hypot(toWorld(x), toWorld(z)) < EDGE + 2
  for (let z = 0; z < GRID - 1; z++) {
    for (let x = 0; x < GRID - 1; x++) {
      if (!inside(x, z) || !inside(x + 1, z + 1) || !inside(x + 1, z) || !inside(x, z + 1)) continue
      const a = z * GRID + x
      index.push(a, a + 1, a + GRID, a + 1, a + GRID + 1, a + GRID)
    }
  }
  land.setIndex(index)
  const low = new Color(0x33506a)
  const middle = new Color(0x4d7f74)
  const high = new Color(0xc4d6a0)
  const mud = new Color(0x27414b)
  const tint = new Color()
  const shape = () => {
    for (let z = 0; z < GRID; z++) {
      for (let x = 0; x < GRID; x++) {
        const i = z * GRID + x
        const wx = toWorld(x)
        const wz = toWorld(z)
        points.setXYZ(i, wx, now[i], -wz)
        const rise = Math.min(1, Math.max(0, (now[i] - 0.5) / 2.6))
        if (rise < 0.5) tint.lerpColors(low, middle, rise * 2)
        else tint.lerpColors(middle, high, rise * 2 - 1)
        const shore = Math.hypot(wx - pond.x, wz - pond.z)
        if (shore < 7) tint.lerp(mud, Math.min(1, (7 - shore) / 2))
        tints.setXYZ(i, tint.r, tint.g, tint.b)
      }
    }
    points.needsUpdate = tints.needsUpdate = true
  }
  // A clean round edge, and height lines like a map's while the ground is the subject
  const lines = { value: 1 }
  const soil = new MeshLambertMaterial({ vertexColors: true, flatShading: true })
  soil.onBeforeCompile = (s) => {
    s.uniforms.lines = lines
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vSpot;\nvoid main() {\n vSpot = position;')
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', `uniform float lines; varying vec3 vSpot;\nvoid main() {\n if (length(vSpot.xz) > ${EDGE}.0) discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float level = vSpot.y / 0.3;
        float line = 1.0 - smoothstep(0.6, 1.6, abs(fract(level - 0.5) - 0.5) / max(fwidth(level), 0.0001));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 1.0, 0.92), line * lines * 0.5 * (1.0 - smoothstep(0.25, 0.7, fwidth(level))));`)
  }
  const ground = new Mesh(land, soil)
  ground.receiveShadow = true
  ground.frustumCulled = false
  scene.add(ground)
  const height = (x: number, z: number) => {
    const gx = Math.min(GRID - 2, Math.max(0, (x / SPAN + 0.5) * (GRID - 1)))
    const gz = Math.min(GRID - 2, Math.max(0, (z / SPAN + 0.5) * (GRID - 1)))
    const [i, j] = [Math.floor(gx), Math.floor(gz)]
    const [u, v] = [gx - i, gz - j]
    const a = j * GRID + i
    return (now[a] * (1 - u) + now[a + 1] * u) * (1 - v) + (now[a + GRID] * (1 - u) + now[a + GRID + 1] * u) * v
  }

  // The side of the island, from the edge of the land down to a point
  const SIDES = 120
  const cliff = new BufferGeometry()
  const cliffAt = new BufferAttribute(new Float32Array((SIDES + 1) * 3 * 3), 3)
  cliff.setAttribute('position', cliffAt)
  const faces: number[] = []
  for (let i = 0; i < SIDES; i++) for (const row of [0, 1]) {
    const a = row * (SIDES + 1) + i
    faces.push(a, a + SIDES + 1, a + 1, a + 1, a + SIDES + 1, a + SIDES + 2)
  }
  cliff.setIndex(faces)
  const cut = () => {
    for (let i = 0; i <= SIDES; i++) {
      const a = ((i % SIDES) / SIDES) * Math.PI * 2
      const rough = perlin(Math.cos(a) * 3 + 9, Math.sin(a) * 3 + 9)
      const [c, s] = [Math.cos(a), Math.sin(a)]
      cliffAt.setXYZ(i, c * EDGE, height(c * EDGE, s * EDGE) + 0.02, -s * EDGE)
      cliffAt.setXYZ(SIDES + 1 + i, c * EDGE * (0.8 + rough * 0.14), -3 - rough * 3, -s * EDGE * (0.8 + rough * 0.14))
      cliffAt.setXYZ(2 * (SIDES + 1) + i, c * EDGE * 0.4, -9 - rough * 5, -s * EDGE * 0.4)
    }
    cliffAt.needsUpdate = true
  }
  const side = new Mesh(cliff, new MeshLambertMaterial({ color: 0x3c4d5e, flatShading: true, side: DoubleSide }))
  side.frustumCulled = false
  scene.add(side)

  // Trees and shore rocks: many copies, one draw call each
  const pines = trees.filter((_, i) => i % 3 !== 1)
  const oaks = trees.filter((_, i) => i % 3 === 1)
  const rocks = Array.from({ length: 14 }, (_, i) => {
    const angle = (i * Math.PI * 2) / 14
    const r = pond.radius + ((i * 37) % 10) / 16
    return { x: pond.x + Math.cos(angle) * r, z: pond.z + Math.sin(angle) * r }
  })
  const many = (shapeOf: BufferGeometry, colour: number, count: number) => {
    const m = new InstancedMesh(shapeOf, new MeshLambertMaterial({ color: colour, flatShading: true }), count)
    m.castShadow = m.receiveShadow = true
    m.frustumCulled = false
    scene.add(m)
    return m
  }
  const trunks = many(new CylinderGeometry(0.22, 0.34, 2, 6).translate(0, 1, 0), 0x6b5144, trees.length)
  const skirts = [0, 1, 2].map((i) => many(new ConeGeometry(1.75 - i * 0.42, 1.9, 7).translate(0, 2.3 + i * 1.15, 0), 0x3f8468, pines.length))
  const crowns = many(new IcosahedronGeometry(1.7, 0).translate(0, 3.2, 0), 0x587a5e, oaks.length)
  const stones = many(new DodecahedronGeometry(0.8, 0), 0x8795a0, rocks.length)
  const matrix = new Matrix4()
  const spin = new Quaternion()
  const up = new Vector3(0, 1, 0)
  const surface = new Mesh(new RingGeometry(0.01, pond.radius, 56, 26).rotateX(-Math.PI / 2), water())
  surface.position.set(pond.x, 1.7, -pond.z)
  scene.add(surface)
  const plant = () => {
    cut()
    let shore = 99
    for (let i = 0; i < 24; i++) shore = Math.min(shore, height(pond.x + Math.cos(i) * (pond.radius + 1.2), pond.z + Math.sin(i) * (pond.radius + 1.2)))
    surface.position.y = shore - 0.08
    const set = (m: InstancedMesh, spots: Spot[], sink = 0) => {
      spots.forEach((s, i) => {
        const size = 0.85 + ((i * 53) % 10) / 28
        matrix.compose(new Vector3(s.x, height(s.x, s.z) - sink, -s.z), spin.setFromAxisAngle(up, i * 2.4), new Vector3(size, size, size))
        m.setMatrixAt(i, matrix)
      })
      m.instanceMatrix.needsUpdate = true
    }
    set(trunks, trees, 0.2)
    skirts.forEach((m) => set(m, pines, 0.2))
    set(crowns, oaks, 0.2)
    set(stones, rocks, 0.1)
  }


  const glow = relicGlow()
  const halo = glowPicture()
  const orb = new SphereGeometry(0.8, 40, 28)
  const orbs = relics.map((r) => {
    const root = new Group()
    root.add(new Mesh(orb, glow))
    const shine = new Sprite(new SpriteMaterial({ map: halo, color: 0x39d5ff, blending: AdditiveBlending, depthWrite: false, depthTest: false, transparent: true }))
    const light = new PointLight(0x2fd0ff, 30, 16, 1.6)
    root.add(shine, light)
    root.position.set(r.x, 0, -r.z)
    scene.add(root)
    return { root, shine, light, spot: r, found: false }
  })

  // You and the guardian
  const you = { x: 0, z: 0, facing: 0 }
  const hero = person({ skin: 0xe8a070, shirt: 0xe07b45, legs: 0x1f8a63, hair: 0x6d7788, tall: 1 })
  const guardian = new Guardian()
  const hunter = person({ skin: 0x6a4433, shirt: 0x23243a, legs: 0x3c2a26, hair: 0x16161d, tall: 1.25 })
  const eyes = new Mesh(new BoxGeometry(0.6, 0.13, 0.1), new MeshBasicMaterial({ color: 0xcc33ff }))
  eyes.position.set(0, 2.0, 0.36)
  hunter.root.add(eyes)
  scene.add(hero.root, hunter.root)

  // The circle the game draws around it in the editor: yellow on patrol, red in a chase
  const RIM = 72
  const rimAt = new BufferAttribute(new Float32Array(RIM * 3), 3)
  const rimPaint = new LineBasicMaterial({ color: 0xffd24d, transparent: true, opacity: 0.9 })
  const rim = new LineLoop(new BufferGeometry().setAttribute('position', rimAt), rimPaint)
  rim.frustumCulled = false
  scene.add(rim)
  const flag = new Mesh(new RingGeometry(0.35, 0.55, 24).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }))
  flag.visible = false
  scene.add(flag)

  let view: View = 'ground'
  let time = 0
  let pointed: Spot | null = null
  let pointedAt = -99
  let caught = 0
  let won = 0
  let news: News = { branch: 'patrol', found: 0 }
  const tell = (next: News) => {
    if (next.branch === news.branch && next.found === news.found) return
    news = next
    onNews(next)
  }

  const play = (dt: number) => {
    if (caught > 0) {
      caught -= dt
      if (caught <= 0) {
        Object.assign(you, { x: 0, z: 0 })
        guardian.reset()
        orbs.forEach((o) => (o.found = false))
        won = 0
        pointed = null
      }
      return
    }
    // All three found: show it for a moment, then put them back
    if (won > 0 && (won -= dt) <= 0) orbs.forEach((o) => (o.found = false))
    // Follow the pointer. When it rests, go for the relics alone, keeping away from the guardian.
    let goal: Spot | null = time - pointedAt < 5 ? pointed : null
    const next = orbs.find((o) => !o.found) ?? orbs[0]
    if (!goal) {
      const gap = Math.hypot(you.x - guardian.x, you.z - guardian.z)
      const fear = Math.max(0, 1 - gap / 13) * 34
      goal = { x: next.spot.x + ((you.x - guardian.x) / gap) * fear, z: next.spot.z + ((you.z - guardian.z) / gap) * fear }
    }
    const reach = Math.min(1, 36 / Math.max(1, Math.hypot(goal.x, goal.z)))
    const [bx, bz] = [you.x, you.z]
    step(you, { x: goal.x * reach, z: goal.z * reach }, rules.move * dt)
    hero.walk(time, Math.hypot(you.x - bx, you.z - bz) > rules.move * dt * 0.3)

    for (const o of orbs) if (!o.found && Math.hypot(you.x - o.spot.x, you.z - o.spot.z) < 1.5) o.found = true
    if (won <= 0 && orbs.every((o) => o.found)) won = 3
    const branch = guardian.tick(you, dt)
    hunter.walk(time, guardian.moving)
    if (branch === 'catch') caught = 1.6
    tell({ branch, found: orbs.filter((o) => o.found).length })
  }

  const pose = () => {
    hero.root.position.set(you.x, height(you.x, you.z), -you.z)
    hero.root.rotation.y = Math.PI - you.facing
    hunter.root.position.set(guardian.x, height(guardian.x, guardian.z), -guardian.z)
    hunter.root.rotation.y = Math.PI - guardian.facing
    const angry = guardian.branch !== 'patrol'
    eyes.material.color.setHex(angry ? 0xff2a14 : 0xcc33ff)
    rimPaint.color.setHex(angry ? 0xff4a3a : 0xffd24d)
    for (let i = 0; i < RIM; i++) {
      const a = (i / RIM) * Math.PI * 2
      const x = guardian.x + Math.cos(a) * rules.detect
      const z = guardian.z + Math.sin(a) * rules.detect
      rimAt.setXYZ(i, x, Math.max(height(x, z), Math.hypot(x - pond.x, z - pond.z) < pond.radius ? surface.position.y : 0) + 0.18, -z)
    }
    rimAt.needsUpdate = true
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.4)
    for (const o of orbs) {
      o.root.visible = view === 'relics' || !o.found
      o.root.position.y = height(o.spot.x, o.spot.z) + 1.5 + Math.sin(time * rules.bobSpeed) * rules.bob
      o.light.intensity = 18 + pulse * 46
      o.shine.scale.setScalar(5 + pulse * 2.4)
    }
    surface.material.uniforms._Time.value = glow.uniforms._Time.value = time
    flag.visible = !!pointed && time - pointedAt < 5 && view === 'guardian'
    if (pointed) flag.position.set(pointed.x, height(pointed.x, pointed.z) + 0.2, -pointed.z)
  }

  const aim = new Vector3(0, 1, 0)
  const eye = new Vector3()
  const seat = { x: 0, y: 1, z: 0, radius: 27, lift: 0.66, turn: 0 }
  const sit = (ease: number) => {
    const mid = { x: (you.x + guardian.x) / 2, z: (you.z + guardian.z) / 2 }
    const gap = Math.hypot(you.x - guardian.x, you.z - guardian.z)
    const want = {
      ground: { x: 0, y: -2.5, z: -1, radius: 25, lift: 0.46, turn: Math.sin(time * 0.12) * 0.5 },
      guardian: { x: mid.x, y: 1.5, z: mid.z, radius: Math.min(24, Math.max(12, gap * 0.62 + 5)), lift: 0.72, turn: Math.sin(time * 0.1) * 0.2 },
      water: { x: pond.x, y: surface.position.y, z: pond.z, radius: 5.6, lift: 0.36, turn: Math.PI + Math.sin(time * 0.16) * 0.4 },
      relics: { x: relics[2].x, y: height(relics[2].x, relics[2].z) + 1.6, z: relics[2].z, radius: 2.1, lift: 0.16, turn: Math.sin(time * 0.22) * 0.4 },
    }[view]
    for (const k of Object.keys(seat) as (keyof typeof seat)[]) seat[k] += (want[k] - seat[k]) * ease
    const away = seat.radius / Math.sin((camera.fov / 2) * (Math.PI / 180)) / Math.min(1, camera.aspect / 1.5)
    aim.set(seat.x, seat.y, -seat.z)
    eye.set(Math.sin(seat.turn) * Math.cos(seat.lift), Math.sin(seat.lift), Math.cos(seat.turn) * Math.cos(seat.lift)).multiplyScalar(away).add(aim)
    camera.position.copy(eye)
    camera.lookAt(aim)
  }

  let ready = false
  const draw = () => {
    if (!ready) return
    pose()
    gl.render(scene, camera)
  }

  let frame = 0
  let last = 0
  let slow = 0
  let seen = false
  // With less motion on, the game runs only after you tap the ground or press an arrow key
  let asked = false
  const loop = (stamp: number) => {
    frame = 0
    if (!seen || (still && !asked)) return
    // Without a graphics card: 24 pictures a second, and none while the page scrolls
    if (easy && last && (scrolling() || stamp - last < 40)) return void (frame = requestAnimationFrame(loop))
    const passed = Math.min(0.05, (stamp - last) / 1000 || 0.016)
    // A device that can't keep up gets a slightly softer picture instead of a jerky one
    if (last && stamp - last > (easy ? 60 : 26) && stamp - last < 200) slow++
    else slow = Math.max(0, slow - 0.5)
    if (slow > (easy ? 6 : 24) && sharpness > (easy ? 0.45 : 0.8)) {
      sharpness = Math.max(easy ? 0.45 : 0.8, sharpness * 0.8)
      gl.setPixelRatio(sharpness)
      slow = 0
    }
    last = stamp
    time += passed
    if (morph < 1) {
      morph = Math.min(1, morph + passed / 0.8)
      const t = morph * morph * (3 - 2 * morph)
      for (let i = 0; i < now.length; i++) now[i] = from[i] + (to[i] - from[i]) * t
      shape()
      plant()
    }
    play(passed)
    sit(1 - Math.exp(-3.2 * passed))
    lines.value += ((view === 'ground' ? 1 : 0) - lines.value) * Math.min(1, passed * 4)
    draw()
    frame = requestAnimationFrame(loop)
  }
  const wake = () => {
    if ((still && !asked) || frame || !seen || !ready) return
    last = 0
    frame = requestAnimationFrame(loop)
  }
  /** For visitors who asked for less motion: jump to the result and draw it once. */
  const jump = () => {
    if (!still) return
    morph = 1
    now.set(to)
    shape()
    plant()
    sit(1)
    lines.value = view === 'ground' ? 1 : 0
    draw()
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = box
    if (!w || !h) return
    gl.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    sit(still ? 1 : 0)
    draw()
  })

  shape()
  plant()
  for (let i = 0; i < 40; i++) hero.walk(0, false)
  sit(1)
  resize.observe(box)

  const ray = new Raycaster()
  const level = new Plane(up, -1.6)
  const hit = new Vector3()
  const point = (e: PointerEvent | MouseEvent) => {
    if (view !== 'guardian') return
    const r = box.getBoundingClientRect()
    ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera)
    if (!ray.ray.intersectPlane(level, hit)) return
    const far = Math.max(1, Math.hypot(hit.x, hit.z) / 36)
    pointed = { x: hit.x / far, z: -hit.z / far }
    pointedAt = time
  }
  const hover = (e: PointerEvent) => e.pointerType === 'mouse' && point(e)
  box.addEventListener('pointermove', hover)
  const go = (e: MouseEvent) => {
    if (view !== 'guardian') return
    point(e)
    asked = true
    wake()
  }
  box.addEventListener('click', go)
  gl.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault())
  // Each part is prepared in a moment of its own, so the page never stops for all of them at once
  const prepare = async () => {
    const alike = new Map<unknown, Object3D[]>()
    scene.traverse((o) => {
      if (!(o instanceof Mesh || o instanceof Sprite)) return
      alike.set(o.material, [...(alike.get(o.material) ?? []), o])
      o.layers.disable(0)
    })
    const context = gl.getContext()
    for (const parts of alike.values()) {
      await settled()
      if (closed) return
      for (const part of parts) part.layers.enable(0)
      pose()
      gl.render(scene, camera)
      // Asking for one pixel makes the browser finish this part now instead of saving it all for later
      context.readPixels(0, 0, 1, 1, context.RGBA, context.UNSIGNED_BYTE, new Uint8Array(4))
    }
    await settled()
    if (closed) return
    ready = true
    draw()
    onReady()
    wake()
  }
  let closed = false
  void prepare()

  return {
    look(next: View) {
      view = next
      pointed = null
      asked = false
      jump()
      wake()
    },
    build(nextSeed: number, nextLayers: readonly boolean[]) {
      seed = nextSeed
      layers = nextLayers
      from = now.slice()
      to = dug()
      morph = 0
      jump()
      wake()
    },
    /** Arrow keys: run a few metres that way. */
    nudge(x: number, z: number) {
      pointed = { x: you.x + x * 7, z: you.z + z * 7 }
      pointedAt = time
      asked = true
      wake()
    },
    visible(on: boolean) {
      seen = on
      if (on) wake()
    },
    close() {
      closed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      box.removeEventListener('pointermove', hover)
      box.removeEventListener('click', go)
      scene.traverse((o: Object3D) => {
        if (o instanceof Mesh) o.geometry.dispose()
      })
      halo.dispose()
      gl.dispose()
      gl.domElement.remove()
    },
  }
}
export type Island3D = ReturnType<typeof openIsland>
