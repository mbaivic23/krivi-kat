import * as THREE from 'three'
import type { Assets } from '../assets'
import { displayTexture, rulesTexture } from '../textures/signs'
import { CAB, HEIGHT, LINTEL_HEIGHT } from './layout'
import { at, box, paperMaterial, plane } from './meshes'

const DOOR_WIDTH = 0.7

export class Lifts {
  readonly near: THREE.Group
  readonly far: THREE.Group
  private display = new THREE.MeshBasicMaterial({ map: displayTexture(0) })
  private glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.5, 1.8) })
  private doors: { panel: THREE.Object3D; side: number }[] = []
  private farMaterials: THREE.MeshStandardMaterial[] = []

  constructor(private assets: Assets) {
    this.far = this.makeCab()
    this.far.rotation.y = Math.PI
    this.near = this.makeCab()
  }

  arrange(floor: number, length: number) {
    this.display.map = displayTexture(floor)
    this.far.position.z = -length
  }

  setOpen(openness: number) {
    for (const { panel, side } of this.doors) {
      panel.position.x = side * (DOOR_WIDTH / 2 + openness * (CAB.doorHalf - 0.02))
    }
  }

  matchReflections(environment: THREE.Texture) {
    const copies = new Map<THREE.Material, THREE.MeshStandardMaterial>()
    this.far.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.MeshStandardMaterial)) return
      const copy = copies.get(o.material) ?? this.turnReflections(o.material, environment)
      copies.set(o.material, copy)
      o.material = copy
    })
    this.farMaterials = [...copies.values()]
  }

  private turnReflections(material: THREE.MeshStandardMaterial, environment: THREE.Texture) {
    const copy = material.clone()
    copy.envMap = environment
    copy.envMapRotation.y = Math.PI
    return copy
  }

  setReflectionStrength(strength: number) {
    for (const material of this.farMaterials) material.envMapIntensity = strength
  }

  private makeCab(): THREE.Group {
    const cab = new THREE.Group()
    this.addSides(cab)
    this.addFrontFloorAndBack(cab)
    this.addCeiling(cab)
    this.addControls(cab)
    this.addDisplays(cab)
    this.addRules(cab)
    this.addOutside(cab)
    return cab
  }

  private addSides(cab: THREE.Group) {
    const { halfWidth, depth, doorHalf } = CAB
    const panel = this.assets.surface('cabPanel')
    const steel = this.assets.surface('steel')
    const brass = this.assets.surface('brass')
    for (const side of [-1, 1]) {
      const rail = this.assets.model('liftRail')
      rail.rotation.y = (-side * Math.PI) / 2
      const door = this.assets.model('liftDoor')
      door.scale.x = DOOR_WIDTH / doorHalf
      this.doors.push({ panel: door, side })
      cab.add(
        at(box(0.03, 0.012, depth - 0.3, this.glow), side * (halfWidth - 0.035), HEIGHT - 0.13, depth / 2 + 0.13),
        at(box(0.01, 0.05, depth - 0.3, brass), side * (halfWidth - 0.06), HEIGHT - 0.145, depth / 2 + 0.13),
        at(box(halfWidth - doorHalf, HEIGHT, 0.04, steel), side * ((halfWidth + doorHalf) / 2), HEIGHT / 2, 0.22),
        at(box(0.04, HEIGHT, depth - 0.04, panel), side * (halfWidth + 0.02), HEIGHT / 2, depth / 2 + 0.02),
        at(box(0.012, 0.12, depth - 0.24, brass), side * (halfWidth - 0.006), 0.06, depth / 2 + 0.12),
        at(box(0.008, HEIGHT, 0.012, brass), side * (halfWidth - 0.004), HEIGHT / 2, 0.95),
        at(box(0.008, HEIGHT, 0.012, brass), side * (halfWidth - 0.004), HEIGHT / 2, 1.6),
        at(rail, side * (halfWidth - 0.06), 0.92, depth / 2 + 0.12),
        at(door, 0, 0, 0.13),
      )
    }
  }

  private addFrontFloorAndBack(cab: THREE.Group) {
    const { halfWidth, depth, doorHalf } = CAB
    const { assets } = this
    const aboveDoor = HEIGHT - LINTEL_HEIGHT
    cab.add(
      at(box(doorHalf * 2, aboveDoor, 0.2, assets.surface('steel')), 0, (LINTEL_HEIGHT + HEIGHT) / 2, 0.14),
      at(box(halfWidth * 2, 0.04, depth, assets.surface('cabFloor')), 0, -0.02, depth / 2),
      at(box(halfWidth * 2, HEIGHT, 0.04, assets.surface('cabPanel')), 0, HEIGHT / 2, depth + 0.02),
      at(box(halfWidth * 2, 0.12, 0.012, assets.surface('brass')), 0, 0.06, depth - 0.006),
    )
  }

  private addCeiling(cab: THREE.Group) {
    const { halfWidth, depth } = CAB
    cab.add(
      at(box(halfWidth * 2, 0.04, depth, this.assets.surface('enamel')), 0, HEIGHT - 0.1, depth / 2 + 0.24),
      at(box(0.88, 0.03, 0.58, this.assets.surface('brass')), 0, HEIGHT - 0.125, 1.25),
      at(box(0.8, 0.02, 0.5, this.glow), 0, HEIGHT - 0.135, 1.25),
      at(new THREE.PointLight('#ffe6c4', 4.2, 3.4, 2), 0, HEIGHT - 0.45, 1.2),
    )
  }

  private addControls(cab: THREE.Group) {
    const controls = new THREE.Group()
    controls.add(this.assets.model('liftPanel'), at(plane(0.2, 0.1, this.display), 0, 1.68, 0.026))
    controls.rotation.y = -Math.PI / 2
    cab.add(at(controls, CAB.halfWidth - 0.002, 0, 0.6))
  }

  private addDisplays(cab: THREE.Group) {
    const overDoor = { z: 0.252, turn: 0, gap: 0.012 }
    const onBackWall = { z: CAB.depth - 0.012, turn: Math.PI, gap: -0.012 }
    for (const { z, turn, gap } of [onBackWall, overDoor]) {
      const number = plane(0.34, 0.17, this.display)
      number.rotation.y = turn
      cab.add(at(box(0.42, 0.24, 0.02, this.assets.surface('blackmetal')), 0, 2.24, z), at(number, 0, 2.24, z + gap))
    }
  }

  private addRules(cab: THREE.Group) {
    const rules = plane(0.35, 0.48, paperMaterial(this.assets, rulesTexture()))
    rules.rotation.y = Math.PI / 2
    cab.add(at(rules, -CAB.halfWidth + 0.004, 1.52, 1.28))
  }

  private addOutside(cab: THREE.Group) {
    const trim = this.assets.model('liftTrim')
    const number = plane(0.34, 0.15, this.display)
    trim.rotation.y = number.rotation.y = Math.PI
    cab.add(trim, at(number, 0, 2.33, -0.047))
  }
}
