import { BoxGeometry, CanvasTexture, Color, Group, Mesh, MeshLambertMaterial, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three'
import { relics, type Branch } from './relic'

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
