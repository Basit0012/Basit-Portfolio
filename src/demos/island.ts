import { Color, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three'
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
