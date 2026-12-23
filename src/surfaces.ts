export const TEXTURES = [
  'wall', 'wall-normal', 'wall-rough', 'stucco', 'stucco-normal', 'stucco-rough', 'hessian', 'hessian-normal',
  'terrazzo', 'terrazzo-normal', 'terrazzo-rough',
  'veneer', 'veneer-normal', 'veneer-rough', 'painted-wood',
  'metal-normal', 'coir', 'coir-normal',
  'skin-normal', 'paper-normal', 'plant', 'grime-wall', 'grime-floor', 'light-short', 'light-long', 'light-bike',
] as const
export type TextureName = (typeof TEXTURES)[number]

export type ShellKind = 'wall' | 'floor' | 'ceiling'

export interface Surface {
  color?: string
  tint?: [number, number, number]
  map?: TextureName
  normal?: TextureName
  bump?: number
  rough?: TextureName
  roughness?: number
  metalness?: number
  tile?: number | [number, number]
  emissive?: string
  twoSided?: boolean
  shell?: ShellKind
}

export const SURFACES = {
  plaster: { map: 'wall', tint: [1.42, 1.27, 1.0], normal: 'wall-normal', rough: 'wall-rough', tile: 2, bump: 1.2, shell: 'wall' },
  oilpaint: { map: 'wall', tint: [0.27, 0.36, 0.22], normal: 'wall-normal', rough: 'wall-rough', roughness: 0.62, tile: 2, shell: 'wall' },
  ceiling: { map: 'stucco', tint: [0.8, 0.76, 0.68], normal: 'stucco-normal', rough: 'stucco-rough', tile: 2, shell: 'ceiling' },
  terrazzo: { map: 'terrazzo', tint: [1.4, 1.42, 1.38], normal: 'terrazzo-normal', rough: 'terrazzo-rough', roughness: 0.8, tile: 2, shell: 'floor' },
  skirting: { map: 'terrazzo', color: '#a08c80', roughness: 0.4, tile: 2 },
  frame: { map: 'painted-wood', color: '#65462e', normal: 'veneer-normal', bump: 0.6, roughness: 0.38 },
  leaf: { map: 'veneer', color: '#8a8772', normal: 'veneer-normal', rough: 'veneer-rough', roughness: 0.75, tile: [0.5, 1] },
  steel: { color: '#bdb8ae', metalness: 1, normal: 'metal-normal', roughness: 0.52, bump: 0.22, tile: 0.5 },
  brass: { color: '#b8945a', metalness: 1, roughness: 0.42 },
  blackmetal: { color: '#1c1c1d', metalness: 0.4, roughness: 0.45 },
  black: { color: '#0a0a0a', roughness: 0.25 },
  bakelite: { color: '#d5cbb0', roughness: 0.32 },
  mat: { map: 'coir', normal: 'coir-normal', roughness: 1, tile: 0.4, bump: 1.4 },
  cork: { map: 'hessian', color: '#b9a282', normal: 'hessian-normal', roughness: 1, tile: 0.27 },
  rubber: { color: '#171616', roughness: 0.82 },
  bikepaint: { color: '#7c1713', roughness: 0.26, metalness: 0.15 },
  leather: { color: '#3a2114', normal: 'skin-normal', roughness: 0.5, tile: 0.15 },
  reflector: { color: '#a11208', roughness: 0.15, emissive: '#2a0200' },
  radiator: { color: '#cfc8b4', normal: 'wall-normal', roughness: 0.42, tile: 1 },
  window: { map: 'painted-wood', color: '#e0d9c6', normal: 'veneer-normal', bump: 0.7, roughness: 0.45 },
  enamel: { color: '#e6e1d4', roughness: 0.3 },
  cabinet: { color: '#8e9187', normal: 'metal-normal', roughness: 0.45, metalness: 0.3 },
  glow: { color: '#ff7a30', emissive: '#ff5a10' },
  lampglass: { color: '#fff4dd' },
  cabPanel: { map: 'veneer', color: '#83897a', normal: 'veneer-normal', bump: 0.4, roughness: 0.4, tile: [0.6, 1.2] },
  cabFloor: { color: '#26241f', normal: 'coir-normal', bump: 0.35, roughness: 0.6, tile: 0.7 },
  terracotta: { color: '#9a5636', normal: 'wall-normal', roughness: 0.85, tile: 0.8 },
  soil: { color: '#1d140d', normal: 'coir-normal', roughness: 1, tile: 0.3 },
  plant: { map: 'plant', roughness: 0.42, tile: 0.3, twoSided: true },
  plantEdge: { color: '#b7a85c', roughness: 0.45, twoSided: true },
  uniform: { map: 'hessian', color: '#39435a', normal: 'hessian-normal', roughness: 0.95, tile: 0.09, bump: 0.6 },
  skin: { color: '#120d0b', roughness: 0.9 },
  stairPaint: { map: 'wall', tint: [0.36, 0.48, 0.3], normal: 'wall-normal', rough: 'wall-rough', roughness: 0.62, tile: 2, twoSided: true },
  stairPlaster: { map: 'wall', tint: [1.7, 1.52, 1.2], normal: 'wall-normal', rough: 'wall-rough', tile: 2 },
  step: { map: 'terrazzo', tint: [1.7, 1.7, 1.65], normal: 'terrazzo-normal', roughness: 0.5, tile: 2 },
  hung: { color: '#3a2415', map: 'painted-wood', normal: 'veneer-normal', roughness: 0.4 },
} satisfies Record<string, Surface>

export type SurfaceName = keyof typeof SURFACES
