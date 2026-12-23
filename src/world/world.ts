import * as THREE from 'three'
import type { AnomalyId } from '../anomalies'
import type { Assets } from '../assets'
import { floorReflection } from '../reflection'
import type { View } from '../textures/scenery'
import { Doors } from './doors'
import { FloorKit } from './floor-kit'
import { Follower } from './follower'
import { Guard } from './guard'
import { Lamps } from './lamps'
import { CORRIDOR_LENGTH, HALF_WIDTH } from './layout'
import { Lifts } from './lifts'
import { Picture } from './picture'
import { addBells, addBicycle, addFittings, addNoticeBoard, addPlant, addWindow, type Obstacle } from './props'
import { addShell } from './shell'
import { Stairs } from './stairs'
import { Subtitles } from './subtitles'

const AMBIENT = 0.42
const AMBIENT_IN_THE_DARK = 0.06
const DARKNESS_LIMIT = -1000

export class World {
  readonly scene = new THREE.Scene()
  obstacles: Obstacle[] = []
  darkFrom = -Infinity
  liftOpen = 0
  guardName = ''

  private kit: FloorKit
  private lamps: Lamps
  private stairs: Stairs
  private lifts: Lifts
  private guard: Guard
  private doors = new Doors()
  private picture = new Picture()
  private mirror: THREE.Object3D
  private follower: Follower | null = null
  private subtitles: Subtitles | null = null
  private spinningWheel: THREE.Object3D | null = null
  private castsShadows = true
  private lastEye = new THREE.Vector3()
  private lastTime = 0

  constructor(private assets: Assets) {
    this.scene.background = new THREE.Color('#020202')
    this.scene.fog = new THREE.FogExp2('#0d0b08', 0.011)
    this.scene.environmentIntensity = AMBIENT
    this.kit = new FloorKit(assets)
    this.lamps = new Lamps(this.scene, assets)
    this.stairs = new Stairs(this.scene)
    this.lifts = new Lifts(assets)
    this.guard = new Guard(assets)
    this.mirror = floorReflection(HALF_WIDTH * 2, assets.texture('terrazzo-rough'))
    this.scene.add(this.kit.root, this.lifts.near, this.lifts.far, this.mirror, this.guard.figure)
  }

  get length() {
    return this.kit.length
  }

  captureAmbient(renderer: THREE.WebGLRenderer) {
    this.mirror.visible = false
    const generator = new THREE.PMREMGenerator(renderer)
    const position = new THREE.Vector3(0.2, 1.35, -7.4)
    const { texture } = generator.fromScene(this.scene, 0.02, 0.1, 60, { position })
    generator.dispose()
    this.scene.environment = texture
    this.lifts.matchReflections(texture)
    this.mirror.visible = true
  }

  setLowQuality(low: boolean) {
    this.castsShadows = !low
    this.mirror.visible = !low
  }

  buildFloor(floor: number, visible: Set<AnomalyId>) {
    const isLong = visible.has('longCorridor')
    const view: View = visible.has('daylight') ? 'day' : visible.has('watchers') ? 'watched' : 'night'
    const { kit } = this
    kit.reset(isLong ? CORRIDOR_LENGTH * 2 : CORRIDOR_LENGTH)
    this.darkFrom = -Infinity
    this.assets.setBakedLight(isLong ? 'long' : visible.has('ceilingBike') ? 'bike' : 'short')

    addShell(kit)
    this.stairs.build(kit, visible.has('stairsUp'), view)
    this.doors.build(kit, visible)
    this.addProps(visible, view)
    this.picture.build(kit, visible.has('livePicture'))
    this.guard.setRole(visible.has('otherYou') ? 'inOtherLift' : visible.has('livePicture') ? 'inPicture' : 'absent')
    this.subtitles = visible.has('subtitles') ? new Subtitles(kit, this.guardName) : null
    this.follower = visible.has('followingSteps') ? new Follower(kit) : null

    this.lifts.arrange(floor, kit.length)
    this.lamps.arrange(kit.length, this.castsShadows)
    this.mirror.position.z = -kit.length / 2
    this.mirror.scale.y = kit.length
  }

  private addProps(visible: Set<AnomalyId>, view: View) {
    const { kit } = this
    addBells(kit, visible, this.guardName)
    addNoticeBoard(kit, visible)
    addWindow(kit, view)
    addFittings(kit)
    const { obstacles, spinningWheel } = addBicycle(kit, visible)
    this.obstacles = [addPlant(kit, visible), ...obstacles]
    this.spinningWheel = spinningWheel
  }

  knock(time: number) {
    this.doors.knock(time)
  }

  followPlayer(dt: number, eye: THREE.Vector3): boolean {
    return this.follower?.update(dt, eye) ?? false
  }

  distanceToOtherGuard(eye: THREE.Vector3): number {
    return this.guard.distanceTo(eye, this.length)
  }

  buzzAt(eye: THREE.Vector3): number {
    const loudness = this.lamps.loudnessAt(eye)
    const isInCab = eye.z > 0 || eye.z < -this.length
    return isInCab ? 0.2 + loudness * (0.25 + 0.75 * this.liftOpen) : loudness
  }

  renderPicture(renderer: THREE.WebGLRenderer) {
    this.picture.render(renderer, this.scene, this.mirror)
  }

  update(time: number, flicker: boolean, eye: THREE.Vector3, yaw: number) {
    const moved = Math.hypot(eye.x - this.lastEye.x, eye.z - this.lastEye.z)
    this.guard.update(time - this.lastTime, moved, eye, yaw, this.length)
    this.subtitles?.update(time, flicker, moved > 0, eye.z, this.lastEye.z)
    this.lastEye.copy(eye)
    this.lastTime = time

    this.updateLight(time, flicker)
    this.lifts.setOpen(this.liftOpen)
    this.doors.update(time, eye)
    if (this.spinningWheel) this.spinningWheel.rotation.z = -time * 0.9
  }

  private updateLight(time: number, flicker: boolean) {
    const litShare = this.lamps.update(time, flicker, this.length, this.darkFrom)
    this.stairs.update(this.darkFrom)
    this.assets.lampState.darkFrom.value = Math.max(this.darkFrom, DARKNESS_LIMIT)
    this.scene.environmentIntensity = AMBIENT * (AMBIENT_IN_THE_DARK + (1 - AMBIENT_IN_THE_DARK) * litShare)
    this.lifts.setReflectionStrength(this.scene.environmentIntensity)
  }
}
