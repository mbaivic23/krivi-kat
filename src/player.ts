import * as THREE from 'three'
import { CAB, HALF_WIDTH } from './world/layout'
import type { World } from './world/world'

export const EYE_HEIGHT = 1.62

const WALK_SPEED = 2.6
const RUN_SPEED = 4.3
const TURN_SPEED = 1.9
const MOUSE_SENSITIVITY = 0.0023
const MAX_PITCH = 1.4
const STRIDE = 0.78
const RADIUS = 0.22
const DOORWAY = { front: -0.05 - RADIUS, inside: 0.24 + RADIUS, halfWidth: CAB.doorHalf - RADIUS }
const KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']

export class Player {
  readonly camera = new THREE.PerspectiveCamera(66, 1, 0.05, 60)
  yaw = 0
  pitch = 0
  private held = new Set<string>()
  private walked = 0

  constructor(private world: World, private onStep: () => void) {
    this.camera.rotation.order = 'YXZ'
    this.camera.position.set(0, EYE_HEIGHT, 1.1)
    addEventListener('keydown', (e) => {
      if (!KEYS.includes(e.code) || e.target instanceof HTMLInputElement) return
      this.held.add(e.code)
      if (e.code.startsWith('Arrow')) e.preventDefault()
    })
    addEventListener('keyup', (e) => this.held.delete(e.code))
    addEventListener('blur', () => this.held.clear())
  }

  get position() {
    return this.camera.position
  }

  look(dx: number, dy: number) {
    this.yaw -= dx * MOUSE_SENSITIVITY
    this.pitch = THREE.MathUtils.clamp(this.pitch - dy * MOUSE_SENSITIVITY, -MAX_PITCH, MAX_PITCH)
  }

  aim() {
    this.camera.rotation.set(this.pitch, this.yaw, 0)
  }

  update(dt: number) {
    const on = (...codes: string[]) => (codes.some((c) => this.held.has(c)) ? 1 : 0)
    this.yaw += (on('ArrowLeft') - on('ArrowRight')) * TURN_SPEED * dt

    const forward = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown')
    const sideways = on('KeyD') - on('KeyA')
    if (forward === 0 && sideways === 0) return
    const speed = (on('ShiftLeft', 'ShiftRight') ? RUN_SPEED : WALK_SPEED) / Math.hypot(forward, sideways)
    const before = this.position.clone()
    this.position.x += (sideways * Math.cos(this.yaw) - forward * Math.sin(this.yaw)) * speed * dt
    this.position.z += (-sideways * Math.sin(this.yaw) - forward * Math.cos(this.yaw)) * speed * dt
    this.collide(before)

    this.walked += before.distanceTo(this.position)
    if (this.walked > STRIDE) {
      this.walked = 0
      this.onStep()
    }
  }

  private collide(before: THREE.Vector3) {
    this.avoidObstacles()
    const isAtFarEnd = this.position.z < -this.world.length / 2
    if (isAtFarEnd) this.turnToOtherEnd(this.position, before)
    this.stayInsideNearEnd(before)
    if (isAtFarEnd) this.turnToOtherEnd(this.position, before)
  }

  private avoidObstacles() {
    const p = this.position
    for (const { x, z, radius } of this.world.obstacles) {
      const [dx, dz] = [p.x - x, p.z - z]
      const distance = Math.hypot(dx, dz)
      const closest = radius + RADIUS
      if (distance > 0 && distance < closest) {
        p.x = x + (dx / distance) * closest
        p.z = z + (dz / distance) * closest
      }
    }
  }

  private stayInsideNearEnd(before: THREE.Vector3) {
    const p = this.position
    const { front, inside, halfWidth } = DOORWAY
    const wasInCab = before.z >= inside
    if (Math.abs(p.x) > halfWidth) {
      if (wasInCab) p.z = Math.max(p.z, inside)
      else if (before.z <= front) p.z = Math.min(p.z, front)
      else p.x = Math.sign(p.x) * halfWidth
    }
    if (this.world.liftOpen < 1 && wasInCab) p.z = Math.max(p.z, inside)
    const limit = (p.z >= inside ? CAB.halfWidth : HALF_WIDTH) - RADIUS
    p.x = THREE.MathUtils.clamp(p.x, -limit, limit)
    p.z = Math.min(p.z, CAB.depth - 0.3)
  }

  private turnToOtherEnd(...points: THREE.Vector3[]) {
    for (const p of points) p.set(-p.x, p.y, -this.world.length - p.z)
  }

  get cab(): { end: 'near' | 'far'; depth: number } {
    const { z } = this.position
    return z < -this.world.length / 2 ? { end: 'far', depth: -this.world.length - z } : { end: 'near', depth: z }
  }

  moveToNearCab() {
    this.turnToOtherEnd(this.position)
    this.yaw += Math.PI
  }
}
