import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'

const shader = {
  name: 'PolishedFloor',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    roughMap: { value: null },
  },
  vertexShader: `
    uniform mat4 textureMatrix;
    varying vec4 vScreen;
    varying vec3 vWorld;
    void main() {
      vScreen = textureMatrix * vec4(position, 1.0);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform sampler2D roughMap;
    varying vec4 vScreen;
    varying vec3 vWorld;
    void main() {
      vec3 toEye = cameraPosition - vWorld;
      float distanceToEye = length(toEye);
      float fresnel = 0.035 + 0.965 * pow(1.0 - toEye.y / distanceToEye, 5.0);
      float rough = texture2D(roughMap, vWorld.xz / 2.0).g;
      vec2 uv = vScreen.xy / vScreen.w;
      float angle = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      vec2 radius = vec2(0.010, 0.034) * rough * 2.6 * min(1.0, 2.2 / distanceToEye + 0.35);
      vec3 sum = vec3(0.0);
      for (int i = 0; i < 16; i++) {
        float r = sqrt((float(i) + 0.5) / 16.0);
        float a = angle + float(i) * 2.39996;
        sum += min(texture2D(tDiffuse, uv + vec2(cos(a), sin(a)) * r * radius).rgb, vec3(6.0));
      }
      gl_FragColor = vec4(sum / 16.0 * fresnel * (1.0 - rough) * 1.25, 1.0);
    }`,
}

export function floorReflection(width: number, roughMap: THREE.Texture): Reflector {
  const mirror = new Reflector(new THREE.PlaneGeometry(width, 1), {
    textureWidth: 960,
    textureHeight: 560,
    multisample: 0,
    shader,
  })
  const material = mirror.material as THREE.ShaderMaterial
  material.uniforms.roughMap.value = roughMap
  material.blending = THREE.AdditiveBlending
  material.transparent = true
  material.depthWrite = false
  mirror.rotation.x = -Math.PI / 2
  mirror.position.y = 0.002
  return mirror
}
