import * as THREE from 'three'

export type Paint = (g: CanvasRenderingContext2D, w: number, h: number) => void

const cache = new Map<string, THREE.CanvasTexture>()

function paintCanvas(w: number, h: number, paint: Paint): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!, w, h)
  return canvas
}

export function softened(blur: number, paint: Paint): Paint {
  return (g, w, h) => {
    const sharp = paintCanvas(w, h, paint)
    g.filter = `blur(${blur}px)`
    g.drawImage(sharp, 0, 0)
  }
}

export function randomFrom(seed: number): () => number {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

export function texture(key: string, w: number, h: number, paint: Paint): THREE.CanvasTexture {
  const existing = cache.get(key)
  if (existing) return existing
  const result = new THREE.CanvasTexture(paintCanvas(w, h, paint))
  result.colorSpace = THREE.SRGBColorSpace
  result.anisotropy = 8
  result.wrapS = result.wrapT = THREE.RepeatWrapping
  cache.set(key, result)
  return result
}
