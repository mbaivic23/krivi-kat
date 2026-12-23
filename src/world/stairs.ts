import * as THREE from 'three'
import type { SurfaceName } from '../surfaces'
import type { View } from '../textures/scenery'
import { closedSignTexture } from '../textures/signs'
import type { FloorKit } from './floor-kit'
import { LAMP_COLOR, setGlassGlow } from './lamps'
import { HALF_WIDTH, PAINT_HEIGHT, STAIR_OPENING } from './layout'
import { at, onWall, outsideMaterial, paperMaterial, type Side } from './meshes'

const { half: HALF, high: HIGH } = STAIR_OPENING
const STEPS = 9
const RUN = 0.28
const RISE = 1.5 / STEPS
const HALF_STOREY = STEPS * RISE
const LANDING = 1.1
const FAR_LANDING = LANDING + (STEPS - 1) * RUN
const BACK = FAR_LANDING + LANDING
const HALF_GAP = 0.05
const FLIGHT_WIDTH = HALF - HALF_GAP
const SLAB = 0.2
const TOP = 5.6
const BOTTOM = -3.2
const RAIL_HEIGHT = 0.95
const LAMP = { height: 1.8, fromBack: 0.6, power: 2.6 }

type ProfilePoint = [depth: number, height: number]

interface Flight {
  side: Side
  level: number
  leadsInward: boolean
  goesUp: boolean
}

export class Stairs {
  private glass = new THREE.MeshBasicMaterial()
  private lower: THREE.PointLight
  private upper: THREE.PointLight
  private leadDown = true

  constructor(scene: THREE.Scene) {
    this.lower = this.makeLight(-1)
    this.upper = this.makeLight(1)
    scene.add(this.lower, this.upper)
  }

  private makeLight(side: Side): THREE.PointLight {
    const light = new THREE.PointLight(LAMP_COLOR, 0, 3.6, 2)
    const x = -HALF_WIDTH - BACK + LAMP.fromBack
    return at(light, x, side * HALF_STOREY + LAMP.height, STAIR_OPENING.z + side * (HALF - 0.3))
  }

  build(kit: FloorKit, onlyUp: boolean, view: View) {
    this.leadDown = !onlyUp
    kit.root.add(new StairwellBuilder(kit, this.glass, onlyUp, view).build())
  }

  update(darkFrom: number) {
    const level = Number(STAIR_OPENING.z > darkFrom)
    this.upper.intensity = LAMP.power * level
    this.lower.intensity = this.leadDown ? LAMP.power * level : 0
    setGlassGlow(this.glass, level)
  }
}

class StairwellBuilder {
  private hall = onWall(-1, STAIR_OPENING.z)

  constructor(
    private kit: FloorKit,
    private glass: THREE.MeshBasicMaterial,
    private onlyUp: boolean,
    private view: View,
  ) {}

  build(): THREE.Group {
    this.addFlight({ side: -1, level: 0, leadsInward: true, goesUp: true })
    this.addFlight({ side: 1, level: 0, leadsInward: true, goesUp: this.onlyUp })
    this.addFlight({ side: -1, level: -HALF_STOREY, leadsInward: false, goesUp: false })
    if (!this.onlyUp) this.addFlight({ side: 1, level: HALF_STOREY, leadsInward: false, goesUp: true })
    this.addLandings()
    this.addLamp(1)
    if (!this.onlyUp) this.addLamp(-1)
    this.addWalls()
    this.addDoorway()
    this.addWindow()
    this.addRope()
    return this.hall
  }

  private addBox(width: number, height: number, thickness: number, name: SurfaceName, x: number, y: number, depth: number) {
    this.hall.add(at(this.kit.box(width, height, thickness, name), x, y, -depth))
  }

  private addProfile(points: ProfilePoint[], name: SurfaceName, x: number, width = 0) {
    const shape = new THREE.Shape(points.map(([depth, height]) => new THREE.Vector2(depth, height)))
    const geometry = width
      ? new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false })
      : new THREE.ShapeGeometry(shape)
    const mesh = this.kit.solid(geometry, name)
    mesh.rotation.y = Math.PI / 2
    this.hall.add(at(mesh, x, 0, 0))
  }

  private addBar(x: number, from: ProfilePoint, to: ProfilePoint, radius: number, name: SurfaceName) {
    const [depth, height] = [to[0] - from[0], to[1] - from[1]]
    const bar = this.kit.solid(new THREE.CylinderGeometry(radius, radius, Math.hypot(depth, height), 14), name)
    bar.rotation.x = Math.atan2(-depth, height)
    this.hall.add(at(bar, x, (from[1] + to[1]) / 2, -(from[0] + to[0]) / 2))
  }

  private addFlight({ side, level, leadsInward, goesUp }: Flight) {
    const forward = leadsInward ? 1 : -1
    const start = leadsInward ? LANDING : FAR_LANDING
    const end = leadsInward ? FAR_LANDING : LANDING
    const rise = goesUp ? RISE : -RISE
    const last = level + STEPS * rise
    const railX = side * (HALF_GAP + 0.03)
    const left = side === -1 ? -HALF : HALF_GAP

    const outline: ProfilePoint[] = [[start, level]]
    for (let i = 0; i < STEPS; i++) {
      const front = start + i * forward * RUN
      const height = level + (i + 1) * rise
      outline.push([front, height])
      if (i === STEPS - 1) break
      const back = front + forward * RUN
      outline.push([back, height])
      const nosing = goesUp ? front + forward * 0.0165 : back - forward * 0.0165
      this.addBox(FLIGHT_WIDTH, 0.012, 0.035, 'blackmetal', (side * (HALF + HALF_GAP)) / 2, height + 0.002, nosing)
      const middle = (front + back) / 2
      if (i % 2 === 0) this.addBar(railX, [middle, height], [middle, height + 0.9 + rise / 2], 0.011, 'blackmetal')
    }
    outline.push([end, last - SLAB], [start, level - SLAB])
    this.addProfile(outline, 'step', left, FLIGHT_WIDTH)

    const underside: ProfilePoint[] = [
      [start, level - SLAB],
      [end, last - SLAB],
      [end, last - SLAB - 0.01],
      [start, level - SLAB - 0.01],
    ]
    this.addProfile(underside, 'stairPlaster', left, FLIGHT_WIDTH)
    this.addBar(railX, [start, level + RAIL_HEIGHT], [end, last + RAIL_HEIGHT], 0.022, 'hung')
    this.addPaint(side, [start, level], [end, last])
  }

  private addPaint(side: number, from: ProfilePoint, to: ProfilePoint) {
    const band: ProfilePoint[] = [from, to, [to[0], to[1] + PAINT_HEIGHT], [from[0], from[1] + PAINT_HEIGHT]]
    this.addProfile(band, 'stairPaint', side * (HALF - 0.004))
  }

  private addLandings() {
    const addLanding = (y: number, depth: number) => {
      this.addBox(HALF * 2, SLAB, LANDING, 'step', 0, y - SLAB / 2, depth)
      this.addBox(HALF * 2, 0.01, LANDING, 'stairPlaster', 0, y - SLAB - 0.005, depth)
    }
    for (const storey of [-1, 0, 1]) addLanding(storey * 2 * HALF_STOREY, LANDING / 2)
    for (const y of [-HALF_STOREY, HALF_STOREY]) {
      addLanding(y, FAR_LANDING + LANDING / 2)
      this.addBox(HALF * 2, PAINT_HEIGHT, 0.008, 'stairPaint', 0, y + PAINT_HEIGHT / 2, BACK - 0.004)
    }
  }

  private addLamp(level: Side) {
    const glass = this.kit.assets.model('lampGlass') as THREE.Mesh
    glass.material = this.glass
    glass.castShadow = false
    const lamp = new THREE.Group()
    lamp.add(glass, this.kit.assets.model('lampBase'))
    lamp.rotation.z = (level * Math.PI) / 2
    this.hall.add(at(lamp, -level * HALF, level * HALF_STOREY + LAMP.height, LAMP.fromBack - BACK))
  }

  private addWalls() {
    const tall = TOP - BOTTOM
    const middle = (TOP + BOTTOM) / 2
    for (const side of [-1, 1]) {
      this.addBox(0.1, tall, BACK, 'stairPlaster', side * (HALF + 0.05), middle, BACK / 2 + 0.01)
      this.addPaint(side, [0.02, 0], [LANDING, 0])
      for (const y of [-HALF_STOREY, HALF_STOREY]) this.addPaint(side, [FAR_LANDING, y], [BACK, y])
    }
    this.addBox(HALF * 2 + 0.2, tall, 0.1, 'stairPlaster', 0, middle, BACK + 0.05)
    this.addBox(HALF * 2 + 0.2, 0.1, BACK, 'stairPlaster', 0, TOP + 0.05, BACK / 2)
    this.addBox(HALF * 2, TOP - HIGH - 0.03, 0.1, 'stairPlaster', 0, (TOP + HIGH + 0.03) / 2, 0.07)
  }

  private addDoorway() {
    for (const side of [-1, 1]) {
      this.addBox(0.09, HIGH + 0.09, 0.2, 'frame', side * (HALF + 0.025), (HIGH + 0.09) / 2, 0.06)
    }
    this.addBox(HALF * 2 - 0.04, 0.09, 0.2, 'frame', 0, HIGH + 0.045, 0.06)
  }

  private addWindow() {
    const pane = this.kit.plane(1.14, 1.14, outsideMaterial(this.view))
    const { uv } = pane.geometry.attributes
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + uv.getX(i) * 0.17, 0.42 + uv.getY(i) * 0.17)
    pane.receiveShadow = false
    this.hall.add(
      at(pane, 0, HALF_STOREY + 1.6, 0.012 - BACK),
      at(this.kit.assets.model('window'), 0, HALF_STOREY + 0.05, 0.03 - BACK),
    )
  }

  private addRope() {
    const reach = HALF - 0.02
    const sag = Array.from({ length: 21 }, (_, i) => {
      const t = i / 10 - 1
      return new THREE.Vector3(t * reach, 0.86 + 0.14 * t * t, 0)
    })
    const rope = this.kit.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sag), 40, 0.013, 10), 'bikepaint')
    rope.castShadow = true
    this.addBox(0.42, 0.21, 0.008, 'blackmetal', 0, 0.75, -0.012)
    const sign = this.kit.plane(0.41, 0.2, paperMaterial(this.kit.assets, closedSignTexture()))
    this.hall.add(rope, at(sign, 0, 0.75, 0.018))
  }
}
