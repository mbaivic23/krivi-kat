import * as THREE from 'three'
import type { Assets } from '../assets'
import { CORRIDOR_LENGTH, HEIGHT, LAMP_GAP } from './layout'

const MAX_LAMPS = (CORRIDOR_LENGTH * 2) / LAMP_GAP
const SHADOW_LAMPS_PER_END = CORRIDOR_LENGTH / LAMP_GAP / 2
const FLICKERING_LAMP = 3
const POWER = 5.5
const UNLIT_GLASS = 0.012

export const LAMP_COLOR = '#ffdcb2'

export function setGlassGlow(glass: THREE.MeshBasicMaterial, level: number) {
  glass.color.setRGB(3.4, 2.95, 2.3).multiplyScalar(UNLIT_GLASS + level)
}

function flickerLevel(time: number, flicker: boolean): number {
  if (!flicker) return 0.6
  return Math.sin(time * 23) + Math.sin(time * 9.1) > 1.25 ? 0.3 : 0.88
}

export class Lamps {
  private lamps: { light: THREE.PointLight; glass: THREE.MeshBasicMaterial; model: THREE.Group }[] = []

  constructor(scene: THREE.Scene, private assets: Assets) {
    for (let i = 0; i < MAX_LAMPS; i++) {
      const z = -LAMP_GAP / 2 - i * LAMP_GAP
      const light = this.makeLight(z)
      const glass = new THREE.MeshBasicMaterial()
      const model = this.makeModel(glass, z)
      scene.add(light, model)
      this.lamps.push({ light, glass, model })
    }
    assets.lampState.flickerZ.value = this.lamps[FLICKERING_LAMP].light.position.z
  }

  private makeLight(z: number): THREE.PointLight {
    const light = new THREE.PointLight(LAMP_COLOR, 0, 10, 2)
    light.position.set(0, HEIGHT - 0.24, z)
    light.shadow.mapSize.set(1024, 1024)
    light.shadow.radius = 5
    light.shadow.bias = -0.002
    light.shadow.normalBias = 0.02
    light.shadow.camera.near = 0.05
    light.shadow.autoUpdate = false
    return light
  }

  private makeModel(glass: THREE.MeshBasicMaterial, z: number): THREE.Group {
    const dome = this.assets.model('lampGlass') as THREE.Mesh
    const base = this.assets.model('lampBase')
    dome.material = glass
    dome.castShadow = base.castShadow = false
    const model = new THREE.Group()
    model.add(dome, base)
    model.position.set(0, HEIGHT, z)
    return model
  }

  arrange(length: number, withShadows: boolean) {
    const count = length / LAMP_GAP
    for (const [i, { light, model }] of this.lamps.entries()) {
      const nearAnEnd = i < SHADOW_LAMPS_PER_END || (i >= count - SHADOW_LAMPS_PER_END && i < count)
      light.castShadow = withShadows && nearAnEnd
      light.shadow.needsUpdate = true
      model.visible = i < count
    }
  }

  update(time: number, flicker: boolean, length: number, darkFrom: number): number {
    const count = length / LAMP_GAP
    let lit = 0
    for (const [i, { light, glass }] of this.lamps.entries()) {
      const isLit = i < count && light.position.z > darkFrom
      const flickers = isLit && i === FLICKERING_LAMP
      const level = flickers ? flickerLevel(time, flicker) : Number(isLit)
      if (isLit) lit += 1
      if (i === FLICKERING_LAMP) this.assets.lampState.flickerLevel.value = isLit ? level : 1
      light.intensity = POWER * level
      setGlassGlow(glass, level)
    }
    return lit / count
  }

  loudnessAt(eye: THREE.Vector3): number {
    let sum = 0
    for (const { light } of this.lamps) sum += light.intensity / POWER / (1 + light.position.distanceToSquared(eye))
    return sum
  }
}
