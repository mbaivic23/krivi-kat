import * as THREE from 'three'
import type { AnomalyId } from '../anomalies'
import type { View } from '../textures/scenery'
import { bellsTexture, noticeTexture } from '../textures/signs'
import type { FloorKit } from './floor-kit'
import { HALF_WIDTH, HEIGHT, WINDOW } from './layout'
import { at, contactShadow, onWall, outsideMaterial, paperMaterial, type Side } from './meshes'

const PLANT = { x: HALF_WIDTH - 0.24, z: -9.1 }
const BICYCLE_Z = -5.45
const WHEEL_HEIGHT = 0.342
const WHEEL_RADIUS = 0.42
const SWITCHES: [Side, number][] = [[-1, -2.15], [1, -6.4], [1, -11.45], [-1, -13.85]]

export interface Obstacle {
  x: number
  z: number
  radius: number
}

export function addBells(kit: FloorKit, visible: Set<AnomalyId>, guardName: string) {
  const names = bellsTexture({
    everybody: visible.has('sameSurname') ? 'Kos' : undefined,
    last: visible.has('yourName') ? guardName : undefined,
  })
  const bells = onWall(-1, -1.35)
  bells.add(
    at(kit.box(0.36, 0.52, 0.024, 'steel'), 0, 1.5, 0.012),
    at(kit.plane(0.32, 0.48, paperMaterial(kit.assets, names)), 0, 1.5, 0.026),
  )
  kit.root.add(bells)
}

export function addNoticeBoard(kit: FloorKit, visible: Set<AnomalyId>) {
  const kind = visible.has('badDate') ? 'badDate' : visible.has('guardNotice') ? 'guard' : 'normal'
  const notice = kit.plane(0.45, 0.6, paperMaterial(kit.assets, noticeTexture(kind)))
  notice.rotation.z = -0.012
  const board = onWall(1, -2.6)
  board.add(
    at(kit.box(0.78, 0.94, 0.03, 'hung'), 0, 1.52, 0.015),
    at(kit.box(0.7, 0.86, 0.004, 'cork'), 0, 1.52, 0.031),
    at(notice, 0, 1.53, 0.037),
    at(kit.mesh(new THREE.SphereGeometry(0.009, 16, 12), 'bikepaint'), 0, 1.8, 0.04),
  )
  kit.root.add(board)
}

export function addBicycle(kit: FloorKit, visible: Set<AnomalyId>) {
  const onCeiling = visible.has('ceilingBike')
  const hasThirdWheel = visible.has('threeWheels')
  const wheels = (hasThirdWheel ? [-0.52, 0.52, 1.24] : [-0.52, 0.52]).map((x) =>
    at(kit.assets.model('wheel'), x, WHEEL_HEIGHT, 0),
  )
  const bicycle = new THREE.Group()
  bicycle.add(kit.assets.model('bikeFrame'), ...wheels)
  if (hasThirdWheel) {
    bicycle.add(kit.assets.model('bikeStrut'))
    kit.root.add(at(kit.disposeOnReset(contactShadow(0.22, 0.8)), -1.17, 0.004, -6.69))
  }
  bicycle.rotation.set(onCeiling ? 0.09 : -0.09, 0, onCeiling ? Math.PI : 0)
  const parking = onWall(-1, BICYCLE_Z)
  parking.add(at(bicycle, 0, onCeiling ? HEIGHT : 0, 0.34))
  kit.root.add(parking)

  const wheelDepths = onCeiling ? [] : hasThirdWheel ? [-4.95, -5.95, -6.7] : [-4.95, -5.95]
  const obstacles: Obstacle[] = wheelDepths.map((z) => ({ x: -1.25, z, radius: WHEEL_RADIUS }))
  return { obstacles, spinningWheel: visible.has('spinningWheel') ? wheels[0] : null }
}

export function addWindow(kit: FloorKit, view: View) {
  const glass = new THREE.MeshStandardMaterial({ color: '#000000', roughness: 0.04, transparent: true, opacity: 0.25 })
  const outside = kit.plane(16, 16, outsideMaterial(view))
  outside.receiveShadow = false
  const wall = onWall(-1, WINDOW.z)
  wall.add(
    kit.assets.model('window'),
    kit.assets.model('radiator'),
    at(outside, 0, 1.4, -7),
    at(kit.plane(1.15, 1.15, glass), 0, 1.55, -0.01),
  )
  kit.root.add(wall)
}

export function addPlant(kit: FloorKit, visible: Set<AnomalyId>): Obstacle {
  kit.root.add(at(kit.assets.model(visible.has('bigPlant') ? 'plantBig' : 'plant'), PLANT.x, 0, PLANT.z))
  return { ...PLANT, radius: 0.16 }
}

export function addFittings(kit: FloorKit) {
  const addFitting = (name: string, side: Side, z: number, y: number) => {
    const wall = onWall(side, z)
    wall.add(at(kit.assets.model(name), 0, y, 0))
    kit.root.add(wall)
  }
  addFitting('cabinet', -1, -14.2, 1.55)
  for (const [side, z] of SWITCHES) addFitting('switch', side, z, 1.15)
}
