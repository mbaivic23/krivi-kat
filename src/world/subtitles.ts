import * as THREE from 'three'
import { subtitleTexture } from '../textures/signs'
import type { FloorKit } from './floor-kit'
import { TELEVISION_DOOR_Z } from './layout'
import { at, onWall } from './meshes'

const READING_DISTANCE = 1.5

function describe(isMoving: boolean, distance: number, previousDistance: number): string {
  if (isMoving) return distance < previousDistance ? 'prilazi.' : 'odlazi.'
  return distance < READING_DISTANCE ? 'čita ovo.' : 'stoji i sluša.'
}

export class Subtitles {
  private text = new THREE.MeshBasicMaterial({ blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })
  private crack = new THREE.MeshBasicMaterial()

  constructor(kit: FloorKit, private guardName: string) {
    this.text.map = subtitleTexture(`${guardName} stoji i sluša.`)
    const line = kit.plane(1.35, 0.21, this.text)
    line.rotation.x = -Math.PI / 2
    const wall = onWall(1, TELEVISION_DOOR_Z)
    wall.add(at(line, 0, 0.006, 0.82), at(kit.box(0.88, 0.014, 0.006, this.crack), 0, 0.026, 0.026))
    kit.root.add(wall)
  }

  update(time: number, flicker: boolean, isMoving: boolean, z: number, previousZ: number) {
    const action = describe(isMoving, Math.abs(z - TELEVISION_DOOR_Z), Math.abs(previousZ - TELEVISION_DOOR_Z))
    this.text.map = subtitleTexture(`${this.guardName} ${action}`)
    const level = flicker ? 0.85 + 0.15 * Math.sin(time * 7) * Math.sin(time * 3.1) : 0.85
    this.text.color.setRGB(0.55, 0.72, 1.1).multiplyScalar(level)
    this.crack.color.setRGB(1.5, 2, 3.2).multiplyScalar(level)
  }
}
