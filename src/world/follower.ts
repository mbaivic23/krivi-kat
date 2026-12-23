import * as THREE from 'three'
import { footprintTexture } from '../textures/scenery'
import type { FloorKit } from './floor-kit'

const METRES_BEHIND = 1.3
const METRES_PER_SECOND = 2.3
const STRIDE = 0.74
const MAX_PRINTS = 26
const TRAIL_SPACING = 0.1
const START_Z = -0.3

export class Follower {
  private trail: THREE.Vector3[] = []
  private position = new THREE.Vector3(0, 0, START_Z)
  private walked = 0
  private steps = 0
  private prints: THREE.Mesh[]

  constructor(kit: FloorKit) {
    const wet = new THREE.MeshBasicMaterial({ map: footprintTexture(), transparent: true, depthWrite: false, opacity: 0.9 })
    this.prints = Array.from({ length: MAX_PRINTS }, () => {
      const print = kit.plane(0.14, 0.31, wet)
      print.rotation.order = 'YXZ'
      print.visible = false
      return print
    })
    kit.root.add(...this.prints)
  }

  update(dt: number, eye: THREE.Vector3): boolean {
    this.recordTrail(eye)
    const distance = Math.min(METRES_PER_SECOND * dt, this.trailLength() - METRES_BEHIND)
    if (distance <= 0) return false
    const heading = this.trail[0].clone().sub(this.position)
    this.advance(distance)
    this.walked += distance
    if (this.walked < STRIDE) return false
    this.walked = 0
    this.leavePrint(heading)
    return true
  }

  private recordTrail({ x, z }: THREE.Vector3) {
    const last = this.trail.at(-1) ?? this.position
    if (z < START_Z && Math.hypot(x - last.x, z - last.z) > TRAIL_SPACING) this.trail.push(new THREE.Vector3(x, 0, z))
  }

  private trailLength(): number {
    let length = 0
    let previous = this.position
    for (const point of this.trail) {
      length += previous.distanceTo(point)
      previous = point
    }
    return length
  }

  private advance(distance: number) {
    while (distance > 0) {
      const toNext = this.position.distanceTo(this.trail[0])
      if (toNext > distance) {
        this.position.lerp(this.trail[0], distance / toNext)
        return
      }
      this.position.copy(this.trail.shift()!)
      distance -= toNext
    }
  }

  private leavePrint(heading: THREE.Vector3) {
    const print = this.prints[this.steps % MAX_PRINTS]
    const side = this.steps % 2 ? 1 : -1
    const angle = Math.atan2(-heading.x, -heading.z)
    const { x, z } = this.position
    print.position.set(x + side * 0.1 * Math.cos(angle), 0.0045, z - side * 0.1 * Math.sin(angle))
    print.rotation.set(-Math.PI / 2, angle, 0)
    print.scale.x = side
    print.visible = true
    this.steps += 1
  }
}
