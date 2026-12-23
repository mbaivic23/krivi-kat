import * as THREE from 'three'
import type { Assets } from '../assets'
import { at, contactShadow } from './meshes'
import { PICTURE_LAYER } from './picture'

const CORRIDOR_LAYER = 0
const STRIDE_FREQUENCY = 4.1

export type GuardRole = 'absent' | 'inPicture' | 'inOtherLift'

export class Guard {
  readonly figure = new THREE.Group()
  private role: GuardRole = 'absent'
  private limbs: { part: THREE.Object3D; swing: number }[] = []
  private walked = 0
  private pace = 0

  constructor(assets: Assets) {
    this.figure.add(assets.model('guardBody'))
    for (const side of [-1, 1]) {
      const arm = at(assets.model('guardArm'), side * 0.2, 1.4, 0)
      arm.scale.x = side
      const leg = at(assets.model('guardLeg'), side * 0.09, 0.915, 0)
      this.figure.add(arm, leg)
      this.limbs.push({ part: arm, swing: side * 0.32 }, { part: leg, swing: -side * 0.42 })
    }
    this.figure.add(at(contactShadow(0.75, 0.6), 0, 0.005, 0))
    this.figure.visible = false
  }

  setRole(role: GuardRole) {
    this.role = role
    this.figure.visible = role !== 'absent'
    this.figure.traverse((o) => o.layers.set(role === 'inOtherLift' ? CORRIDOR_LAYER : PICTURE_LAYER))
  }

  distanceTo(eye: THREE.Vector3, corridorLength: number): number {
    return this.role === 'inOtherLift' ? Math.hypot(2 * eye.x, corridorLength + 2 * eye.z) : Infinity
  }

  update(dt: number, moved: number, eye: THREE.Vector3, yaw: number, corridorLength: number) {
    if (this.role === 'absent') return
    if (this.role === 'inOtherLift') {
      this.figure.position.set(-eye.x, 0, -corridorLength - eye.z)
      this.figure.rotation.y = yaw
    } else {
      this.figure.position.set(eye.x, 0, eye.z)
      this.figure.rotation.y = yaw + Math.PI
    }
    this.walked += moved
    this.pace += (Number(moved > 0) - this.pace) * Math.min(1, dt * 9)
    const phase = Math.sin(this.walked * STRIDE_FREQUENCY) * this.pace
    for (const { part, swing } of this.limbs) part.rotation.x = phase * swing
  }
}
