import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { FXAAPass } from 'three/examples/jsm/postprocessing/FXAAPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`

const lens = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, grain: { value: 0.016 } },
  vertexShader,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float time;
    uniform float grain;
    varying vec2 vUv;
    void main() {
      vec2 fromCenter = vUv - 0.5;
      float edge = dot(fromCenter, fromCenter);
      vec2 split = fromCenter * edge * 0.006;
      vec3 color = vec3(
        texture2D(tDiffuse, vUv + split).r,
        texture2D(tDiffuse, vUv).g,
        texture2D(tDiffuse, vUv - split).b);
      color = mix(color, color * color * (3.0 - 2.0 * color), 0.22);
      color *= 1.0 - 0.5 * edge;
      float noise = fract(sin(dot(gl_FragCoord.xy + fract(time) * 91.7, vec2(12.9898, 78.233))) * 43758.5453);
      gl_FragColor = vec4(color + (noise - 0.5) * grain, 1.0);
    }`,
}

export class Post {
  private composer: EffectComposer
  private lens = new ShaderPass(lens)

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
    this.composer = new EffectComposer(
      renderer,
      new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }),
    )
    this.composer.addPass(new RenderPass(scene, camera))
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.22, 0.55, 1.6))
    this.composer.addPass(new OutputPass())
    this.composer.addPass(new FXAAPass())
    this.composer.addPass(this.lens)
  }

  setGrain(on: boolean) {
    this.lens.uniforms.grain.value = on ? 0.016 : 0
  }

  setSize(width: number, height: number, pixelRatio: number) {
    this.composer.setPixelRatio(pixelRatio)
    this.composer.setSize(width, height)
  }

  render(time: number) {
    this.lens.uniforms.time.value = time
    this.composer.render()
  }
}
