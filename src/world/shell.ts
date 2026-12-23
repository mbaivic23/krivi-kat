import * as THREE from 'three'
import type { SurfaceName } from '../surfaces'
import type { FloorKit } from './floor-kit'
import { CAB, HALF_WIDTH, HEIGHT, LINTEL_HEIGHT, PAINT_HEIGHT, STAIR_OPENING, WINDOW } from './layout'
import { at, onWall } from './meshes'

const ATLAS_HEIGHT = 14.6
const ATLAS_ROW = { floor: 0, ceiling: 3.1, left: 6.2, right: 9, ends: 11.8 }

interface WallStrip {
  atlasRow: number
  toAtlasMetres: (x: number) => number
}

export function addShell(kit: FloorKit) {
  addFloorAndCeiling(kit)
  addLeftWall(kit)
  addRightWall(kit)
  addPipe(kit, -1, HEIGHT - 0.09)
  addPipe(kit, 1, HEIGHT - 0.14)
  addEndWalls(kit)
}

function setLightUv(mesh: THREE.Mesh, toAtlas: (u: number, v: number) => [number, number]) {
  const { uv } = mesh.geometry.attributes
  const light = new Float32Array(uv.count * 2)
  for (let i = 0; i < uv.count; i++) light.set(toAtlas(uv.getX(i), uv.getY(i)), i * 2)
  mesh.geometry.setAttribute('uv1', new THREE.BufferAttribute(light, 2))
}

function setMetreUv(mesh: THREE.Mesh, toMetres: (u: number, v: number) => [number, number]) {
  const { uv } = mesh.geometry.attributes
  for (let i = 0; i < uv.count; i++) uv.setXY(i, ...toMetres(uv.getX(i), uv.getY(i)))
}

function addFloorAndCeiling(kit: FloorKit) {
  const { length } = kit
  const width = HALF_WIDTH * 2
  const addSlab = (name: SurfaceName, atlasRow: number, y: number, turn: number, along: (v: number) => number) => {
    const slab = kit.plane(width, length, name)
    setLightUv(slab, (u, v) => [along(v), (atlasRow + u * width) / ATLAS_HEIGHT])
    setMetreUv(slab, (u, v) => [u * width, v * length])
    slab.rotation.x = turn
    kit.root.add(at(slab, 0, y, -length / 2))
  }
  addSlab('terrazzo', ATLAS_ROW.floor, 0, -Math.PI / 2, (v) => v)
  addSlab('ceiling', ATLAS_ROW.ceiling, HEIGHT, Math.PI / 2, (v) => 1 - v)
}

function addWall(kit: FloorKit, parent: THREE.Group, strip: WallStrip, from: number, to: number, low = 0, high = HEIGHT) {
  const width = to - from
  const addBand = (bottom: number, top: number, name: SurfaceName) => {
    if (top <= bottom) return
    const band = kit.plane(width, top - bottom, name)
    const toMetres = (u: number, v: number): [number, number] => [from + u * width, bottom + v * (top - bottom)]
    setLightUv(band, (u, v) => {
      const [x, y] = toMetres(u, v)
      return [strip.toAtlasMetres(x) / kit.length, (strip.atlasRow + y) / ATLAS_HEIGHT]
    })
    setMetreUv(band, toMetres)
    parent.add(at(band, (from + to) / 2, (bottom + top) / 2, 0))
  }
  addBand(low, Math.min(high, PAINT_HEIGHT), 'oilpaint')
  addBand(Math.max(low, PAINT_HEIGHT), high, 'plaster')
}

function addPaintLine(kit: FloorKit, wall: THREE.Group, from: number, to: number) {
  wall.add(at(kit.box(to - from, 0.016, 0.006, 'frame'), (from + to) / 2, PAINT_HEIGHT, 0))
}

function addSkirting(kit: FloorKit, wall: THREE.Group, from: number, to: number) {
  wall.add(at(kit.box(to - from, 0.1, 0.024, 'skirting'), (from + to) / 2, 0.05, 0.006))
}

function addLeftWall(kit: FloorKit) {
  const wall = onWall(-1, 0)
  const strip: WallStrip = { atlasRow: ATLAS_ROW.left, toAtlasMetres: (x) => x }
  let from = 0
  for (const { z, half, low, high } of [STAIR_OPENING, WINDOW]) {
    const [start, end] = [-z - half, -z + half]
    addWall(kit, wall, strip, from, start)
    addWall(kit, wall, strip, start, end, 0, low)
    addWall(kit, wall, strip, start, end, high)
    addPaintLine(kit, wall, from, start)
    from = end
  }
  addWall(kit, wall, strip, from, kit.length)
  addPaintLine(kit, wall, from, kit.length)
  addSkirting(kit, wall, 0, -STAIR_OPENING.z - STAIR_OPENING.half)
  addSkirting(kit, wall, -STAIR_OPENING.z + STAIR_OPENING.half, kit.length)
  kit.root.add(wall)
}

function addRightWall(kit: FloorKit) {
  const wall = onWall(1, 0)
  addWall(kit, wall, { atlasRow: ATLAS_ROW.right, toAtlasMetres: (x) => -x }, -kit.length, 0)
  addPaintLine(kit, wall, -kit.length, 0)
  addSkirting(kit, wall, -kit.length, 0)
  kit.root.add(wall)
}

function addPipe(kit: FloorKit, side: number, y: number) {
  const pipe = kit.solid(new THREE.CylinderGeometry(0.026, 0.026, kit.length, 18), 'radiator')
  pipe.rotation.x = Math.PI / 2
  kit.root.add(at(pipe, side * (HALF_WIDTH - 0.07), y, -kit.length / 2))
  for (let z = -1; z > -kit.length; z -= 2) {
    kit.root.add(at(kit.box(0.1, 0.02, 0.022, 'steel'), side * (HALF_WIDTH - 0.05), y - 0.03, z))
  }
}

function addEndWalls(kit: FloorKit) {
  const nearEnd = { z: 0, turn: Math.PI, toAtlasMetres: (x: number) => 1.5 - x }
  const farEnd = { z: -kit.length, turn: 0, toAtlasMetres: (x: number) => 4.6 + x }
  for (const { z, turn, toAtlasMetres } of [nearEnd, farEnd]) {
    const end = new THREE.Group()
    const strip: WallStrip = { atlasRow: ATLAS_ROW.ends, toAtlasMetres }
    addWall(kit, end, strip, -HALF_WIDTH, -CAB.doorHalf)
    addWall(kit, end, strip, CAB.doorHalf, HALF_WIDTH)
    addWall(kit, end, strip, -CAB.doorHalf, CAB.doorHalf, LINTEL_HEIGHT)
    end.rotation.y = turn
    kit.root.add(at(end, 0, 0, z))
  }
}
