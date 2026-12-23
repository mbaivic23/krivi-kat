import * as THREE from 'three'
import { paintingTexture } from '../textures/scenery'
import type { FloorKit } from './floor-kit'
import { at, onWall } from './meshes'

export const PICTURE_LAYER = 1

export class Picture {
  private target = new THREE.WebGLRenderTarget(768, 576, { type: THREE.HalfFloatType, samples: 4 })
  private camera = new THREE.PerspectiveCamera(58, 4 / 3, 0.05, 40)
  private liveCanvas: THREE.Object3D | null = null

  constructor() {
    this.camera.position.set(-1.25, 2.35, -3.4)
    this.camera.lookAt(0.35, 0.95, -8.6)
    this.camera.layers.enable(PICTURE_LAYER)
  }

  build(kit: FloorKit, isLive: boolean) {
    const oils = new THREE.MeshStandardMaterial({
      map: isLive ? this.target.texture : paintingTexture(),
      normalMap: kit.assets.texture('wall-normal', 0.9),
      roughness: 0.4,
    })
    const canvas = at(kit.plane(0.6, 0.45, oils), 0, 0, 0.022)
    this.liveCanvas = isLive ? canvas : null

    const framed = new THREE.Group()
    framed.add(canvas)
    for (const side of [-1, 1]) {
      framed.add(
        at(kit.box(0.7, 0.05, 0.035, 'hung'), 0, side * 0.25, 0.018),
        at(kit.box(0.05, 0.45, 0.035, 'hung'), side * 0.325, 0, 0.018),
      )
    }
    framed.rotation.z = 0.075
    const wall = onWall(1, -8)
    wall.add(at(framed, 0, 1.66, 0))
    kit.root.add(wall)
  }

  render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, mirror: THREE.Object3D) {
    if (!this.liveCanvas) return
    const mirrorWasVisible = mirror.visible
    mirror.visible = this.liveCanvas.visible = false
    renderer.setRenderTarget(this.target)
    renderer.render(scene, this.camera)
    renderer.setRenderTarget(null)
    mirror.visible = mirrorWasVisible
    this.liveCanvas.visible = true
  }
}
