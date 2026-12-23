import * as THREE from 'three'
import type { AnomalyId } from '../anomalies'
import { matTexture, numberTexture, speakingMatTexture } from '../textures/signs'
import type { FloorKit } from './floor-kit'
import { RESTLESS_DOOR_Z, TELEVISION_DOOR_Z } from './layout'
import { at, onWall, type Side } from './meshes'

const HANDLE = { x: 0.4, y: 1.08 }
const UPSIDE_DOWN_LIFT = 2.084
const PEEP_DISTANCE = 2.6
const KNOCK_SECONDS = 0.8

interface DoorLook {
  number: number
  upsideDown?: boolean
  mat?: 'turned' | 'speaking'
}

function doorsOf(visible: Set<AnomalyId>): [side: Side, z: number, look: DoorLook][] {
  const doors: [Side, number, DoorLook][] = [
    [-1, -3, { number: 1 }],
    [1, TELEVISION_DOOR_Z, { number: 2, mat: visible.has('turnedMat') ? 'turned' : undefined }],
    [-1, RESTLESS_DOOR_Z, { number: 3 }],
    [1, -10.5, { number: 4, upsideDown: visible.has('upsideDoor') }],
    [-1, -13, { number: visible.has('sameNumber') ? 3 : 5, mat: visible.has('speakingMat') ? 'speaking' : undefined }],
    [1, -15.5, { number: 6 }],
  ]
  if (visible.has('extraDoor')) doors.push([1, -13, { number: 7 }])
  return doors
}

export class Doors {
  private knockingLeaf: THREE.Object3D | null = null
  private knockedAt = -Infinity
  private restlessHandle: THREE.Object3D | null = null
  private peepLights: { glow: THREE.Object3D; z: number }[] = []
  private peepMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.4, 1.5) })

  build(kit: FloorKit, visible: Set<AnomalyId>) {
    this.knockingLeaf = this.restlessHandle = null
    this.knockedAt = -Infinity
    this.peepLights = []
    for (const [side, z, look] of doorsOf(visible)) {
      const { leaf, handle, peephole } = addDoor(kit, side, z, look)
      if (visible.has('knocking') && z === RESTLESS_DOOR_Z) this.knockingLeaf = leaf
      if (visible.has('movingHandle') && z === RESTLESS_DOOR_Z) this.restlessHandle = handle
      if (visible.has('litPeepholes')) {
        const glow = at(kit.mesh(new THREE.CircleGeometry(0.0095, 24), this.peepMaterial), 0, 0, 0.0385)
        peephole.add(glow)
        this.peepLights.push({ glow, z })
      }
    }
  }

  knock(time: number) {
    this.knockedAt = time
  }

  update(time: number, eye: THREE.Vector3) {
    for (const { glow, z } of this.peepLights) glow.visible = Math.abs(eye.z - z) > PEEP_DISTANCE
    if (this.restlessHandle) {
      const distance = Math.abs(eye.z - RESTLESS_DOOR_Z)
      this.restlessHandle.rotation.z = 0.62 * THREE.MathUtils.smoothstep(2.4 - distance, 0, 1.4)
    }
    if (this.knockingLeaf) {
      const age = time - this.knockedAt
      this.knockingLeaf.position.z = age < KNOCK_SECONDS ? 0.012 * Math.abs(Math.sin(age * 12)) : 0
    }
  }
}

function addDoor(kit: FloorKit, side: Side, z: number, look: DoorLook) {
  const { assets } = kit
  const brassNumber = new THREE.MeshStandardMaterial({ map: numberTexture(look.number), roughness: 0.35, metalness: 0.5 })
  const handle = at(assets.model('handle'), HANDLE.x, HANDLE.y, 0)
  const peephole = at(assets.model('peephole'), 0, 1.5, 0)
  peephole.scale.set(1.7, 1.7, 1)

  const leaf = new THREE.Group()
  leaf.add(assets.model('doorLeaf'), assets.model('lever'), handle, peephole)
  leaf.add(at(kit.plane(0.1, 0.1, brassNumber), 0, 1.7, 0.026))
  if (look.upsideDown) {
    leaf.rotation.z = Math.PI
    leaf.position.y = UPSIDE_DOWN_LIFT
  }

  const wall = onWall(side, z)
  wall.add(leaf, assets.model('doorFrame'), makeMat(kit, look), at(assets.model('doorbell'), 0.7, 1.2, 0))
  kit.root.add(wall)
  return { leaf, handle, peephole }
}

function makeMat(kit: FloorKit, look: DoorLook): THREE.Group {
  const woven = new THREE.MeshStandardMaterial({
    map: look.mat === 'speaking' ? speakingMatTexture() : matTexture(look.number),
    normalMap: kit.assets.texture('coir-normal', 0.6),
    roughness: 1,
    transparent: true,
    depthWrite: false,
  })
  const pattern = kit.plane(0.7, 0.4, woven)
  pattern.rotation.x = -Math.PI / 2
  const mat = new THREE.Group()
  mat.add(kit.assets.model('mat'), at(pattern, 0, 0.0215, 0))
  mat.position.z = 0.42
  if (look.mat === 'turned') mat.rotation.y = Math.PI / 2
  return mat
}
