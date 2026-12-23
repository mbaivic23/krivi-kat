import type * as THREE from 'three'
import type { ShellKind } from './surfaces'

const FRAGMENT_HEADER = `
varying vec3 vShell;
uniform sampler2D grime;
uniform float darkFrom;
uniform float flickerZ;
uniform float flickerLevel;
float relief(vec3 flatNormal, vec3 bumpNormal) {
  float first = -3.0 * floor(-vShell.z / 3.0) - 1.5;
  float second = first + (vShell.z > first ? 3.0 : -3.0);
  float flatSum = 0.0;
  float bumpSum = 0.0;
  for (int i = 0; i < 2; i++) {
    vec3 toLamp = vec3(0.0, 2.3, i == 0 ? first : second) - vShell;
    float weight = 1.0 / (dot(toLamp, toLamp) + 0.3);
    vec3 direction = normalize((viewMatrix * vec4(toLamp, 0.0)).xyz);
    flatSum += weight * (max(dot(flatNormal, direction), 0.0) + 0.25);
    bumpSum += weight * (max(dot(bumpNormal, direction), 0.0) + 0.25);
  }
  return bumpSum / flatSum;
}`

const DIMMED_LIGHT_MAP = `
float nearFlicker = exp(-pow((vShell.z - flickerZ) / 1.6, 2.0));
irradiance = texture2D(lightMap, vLightMapUv).rgb * lightMapIntensity;
irradiance *= mix(1.0, flickerLevel, nearFlicker) * smoothstep(-1.6, 0.8, vShell.z - darkFrom);
irradiance *= relief(nonPerturbedNormal, normal);`

const GRIME_UV: Record<ShellKind, string | null> = {
  wall: 'vec2((vShell.z + vShell.x * 3.7) / 18.0, vShell.y / 2.7)',
  floor: 'vec2(vShell.x / 3.0 + 0.5, vShell.z / 18.0)',
  ceiling: null,
}

export interface LampState extends Record<string, THREE.IUniform<number>> {
  darkFrom: THREE.IUniform<number>
  flickerZ: THREE.IUniform<number>
  flickerLevel: THREE.IUniform<number>
}

export function lightFromMap(
  material: THREE.MeshStandardMaterial,
  kind: ShellKind,
  grime: THREE.Texture | null,
  lampState: LampState,
) {
  const append = (source: string, chunk: string, code: string) =>
    source.replace(`#include <${chunk}>`, `#include <${chunk}>\n${code}`)
  const grimeUv = GRIME_UV[kind]

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, lampState, { grime: { value: grime } })
    let { vertexShader, fragmentShader } = shader
    vertexShader = append(vertexShader, 'common', 'varying vec3 vShell;')
    vertexShader = append(vertexShader, 'begin_vertex', 'vShell = (modelMatrix * vec4(position, 1.0)).xyz;')
    fragmentShader = append(fragmentShader, 'common', FRAGMENT_HEADER)
    if (grimeUv) {
      fragmentShader = append(fragmentShader, 'map_fragment', `diffuseColor.rgb *= texture2D(grime, ${grimeUv}).rgb;`)
    }
    fragmentShader = append(fragmentShader, 'lights_fragment_maps', DIMMED_LIGHT_MAP)
    fragmentShader = fragmentShader.replace(
      '#include <lights_fragment_end>',
      'reflectedLight.directDiffuse = vec3(0.0);\n#include <lights_fragment_end>',
    )
    Object.assign(shader, { vertexShader, fragmentShader })
  }
  material.customProgramCacheKey = () => `shell-${kind}`
}
