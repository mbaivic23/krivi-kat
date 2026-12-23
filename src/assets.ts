import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { lightFromMap, type LampState } from './shell-material'
import { SURFACES, TEXTURES, type ShellKind, type Surface, type SurfaceName, type TextureName } from './surfaces'

const MODEL_FILES = ['door', 'bicycle', 'radiator', 'window', 'lamp', 'lift', 'fittings', 'plant', 'guard']
const LIGHT_RANGE = 6

export type BakedLight = 'short' | 'long' | 'bike'

export class Assets {
  readonly lampState: LampState = { darkFrom: { value: -1000 }, flickerZ: { value: 0 }, flickerLevel: { value: 1 } }
  private shell: THREE.MeshStandardMaterial[] = []
  private baked: Record<BakedLight, THREE.Texture>
  private models = new Map<string, THREE.Object3D>()
  private materials = new Map<SurfaceName, THREE.MeshStandardMaterial>()

  private constructor(private textures: Map<TextureName, THREE.Texture>) {
    this.baked = { short: this.bakedTexture('light-short'), long: this.bakedTexture('light-long'), bike: this.bakedTexture('light-bike') }
  }

  static async load(): Promise<Assets> {
    const textureLoader = new THREE.TextureLoader()
    const modelLoader = new GLTFLoader()
    const base = `${import.meta.env.BASE_URL}assets/`
    const [textures, files] = await Promise.all([
      Promise.all(TEXTURES.map(async (name) => [name, await textureLoader.loadAsync(`${base}${name}.jpg`)] as const)),
      Promise.all(MODEL_FILES.map((name) => modelLoader.loadAsync(`${base}${name}.glb`))),
    ])
    const assets = new Assets(new Map(textures))
    for (const file of files) {
      for (const node of [...file.scene.children]) {
        node.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return
          o.material = assets.surface(o.material.name as SurfaceName)
          o.castShadow = o.receiveShadow = true
        })
        assets.models.set(node.name, node)
      }
    }
    return assets
  }

  model(name: string): THREE.Object3D {
    return this.models.get(name)!.clone()
  }

  texture(name: TextureName, tile: number | [number, number] = 1, isColor = false): THREE.Texture {
    const texture = this.textures.get(name)!.clone()
    const [x, y] = typeof tile === 'number' ? [tile, tile] : tile
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(1 / x, 1 / y)
    texture.anisotropy = 16
    if (isColor) texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }

  surface(name: SurfaceName): THREE.MeshStandardMaterial {
    const existing = this.materials.get(name)
    if (existing) return existing
    const s: Surface = SURFACES[name]
    const tile = s.tile ?? 1
    const material = new THREE.MeshStandardMaterial({
      color: s.color ?? '#ffffff',
      metalness: s.metalness ?? 0,
      roughness: s.roughness ?? (s.rough ? 1 : 0.7),
      map: s.map ? this.texture(s.map, tile, true) : null,
      normalMap: s.normal ? this.texture(s.normal, tile) : null,
      roughnessMap: s.rough ? this.texture(s.rough, tile) : null,
      emissive: s.emissive ?? '#000000',
      side: s.twoSided ? THREE.DoubleSide : THREE.FrontSide,
    })
    material.normalScale.setScalar(s.bump ?? 1)
    if (s.tint) material.color.setRGB(...s.tint)
    if (s.shell) this.lightShell(material, s.shell)
    this.materials.set(name, material)
    return material
  }

  setBakedLight(name: BakedLight) {
    for (const material of this.shell) material.lightMap = this.baked[name]
  }

  private bakedTexture(name: TextureName): THREE.Texture {
    const texture = this.texture(name, 1, true)
    texture.channel = 1
    return texture
  }

  private lightShell(material: THREE.MeshStandardMaterial, kind: ShellKind) {
    this.shell.push(material)
    material.lightMap = this.baked.short
    material.lightMapIntensity = LIGHT_RANGE
    lightFromMap(material, kind, kind === 'ceiling' ? null : this.texture(`grime-${kind}`), this.lampState)
  }
}
