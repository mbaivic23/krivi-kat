import * as THREE from 'three'
import type { Assets } from '../assets'
import type { SurfaceName } from '../surfaces'
import { CORRIDOR_LENGTH } from './layout'
import { box, plane } from './meshes'

type Look = SurfaceName | THREE.Material

export class FloorKit {
  readonly root = new THREE.Group()
  length = CORRIDOR_LENGTH
  private geometries: THREE.BufferGeometry[] = []

  constructor(readonly assets: Assets) {}

  reset(length: number) {
    for (const geometry of this.geometries) geometry.dispose()
    this.geometries = []
    this.root.clear()
    this.length = length
  }

  disposeOnReset<T extends THREE.Mesh>(mesh: T): T {
    this.geometries.push(mesh.geometry)
    return mesh
  }

  box(width: number, height: number, depth: number, look: Look): THREE.Mesh {
    return this.disposeOnReset(box(width, height, depth, this.material(look)))
  }

  plane(width: number, height: number, look: Look): THREE.Mesh {
    return this.disposeOnReset(plane(width, height, this.material(look)))
  }

  mesh(geometry: THREE.BufferGeometry, look: Look): THREE.Mesh {
    return this.disposeOnReset(new THREE.Mesh(geometry, this.material(look)))
  }

  solid(geometry: THREE.BufferGeometry, look: Look): THREE.Mesh {
    const mesh = this.mesh(geometry, look)
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }

  private material(look: Look): THREE.Material {
    return typeof look === 'string' ? this.assets.surface(look) : look
  }
}
