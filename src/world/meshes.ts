import * as THREE from 'three'
import type { Assets } from '../assets'
import { contactTexture, viewTexture, type View } from '../textures/scenery'
import { HALF_WIDTH } from './layout'

export type Side = -1 | 1

export function plane(width: number, height: number, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material)
  mesh.receiveShadow = true
  return mesh
}

export function box(width: number, height: number, depth: number, material: THREE.Material): THREE.Mesh {
  const geometry = new THREE.BoxGeometry(width, height, depth)
  measureUvInMetres(geometry)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

function measureUvInMetres(geometry: THREE.BoxGeometry) {
  const { position, normal, uv } = geometry.attributes
  for (let i = 0; i < uv.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)]
    if (Math.abs(normal.getX(i)) > 0.5) uv.setXY(i, z, y)
    else if (Math.abs(normal.getY(i)) > 0.5) uv.setXY(i, x, z)
    else uv.setXY(i, x, y)
  }
}

export function at<T extends THREE.Object3D>(object: T, x: number, y: number, z: number): T {
  object.position.set(x, y, z)
  return object
}

export function onWall(side: Side, z: number): THREE.Group {
  const group = new THREE.Group()
  group.position.set(side * HALF_WIDTH, 0, z)
  group.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2
  return group
}

export function contactShadow(width: number, length: number): THREE.Mesh {
  const material = new THREE.MeshBasicMaterial({ map: contactTexture(), transparent: true, depthWrite: false })
  const shadow = plane(width, length, material)
  shadow.rotation.x = -Math.PI / 2
  return shadow
}

export function paperMaterial(assets: Assets, map: THREE.Texture): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map,
    roughness: 0.85,
    normalMap: assets.texture('paper-normal'),
    normalScale: new THREE.Vector2(0.5, 0.5),
  })
}

export function outsideMaterial(view: View): THREE.MeshBasicMaterial {
  const color = new THREE.Color().setScalar(view === 'day' ? 1.15 : 1)
  return new THREE.MeshBasicMaterial({ map: viewTexture(view), color })
}
