import { describe, expect, it } from 'vitest'
import { ANOMALIES } from './anomalies'
import { DANGERS, decide, newGame, ROOF, type Direction, type Game } from './rules'

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const right = (game: Game): Direction => (game.anomaly ? 'back' : 'onward')
const wrong = (game: Game): Direction => (game.anomaly ? 'onward' : 'back')

describe('decisions', () => {
  it('takes a perfect player from the ground floor to the roof', () => {
    const game = newGame()
    const random = seeded(1)
    for (let i = 0; i < ROOF; i++) expect(decide(game, right(game), random)).toBe(true)
    expect(game.floor).toBe(ROOF)
  })

  it('sends the player to a normal ground floor after any mistake', () => {
    for (const anomaly of [null, 'upsideDoor'] as const) {
      const game = { ...newGame(), floor: 6, anomaly }
      expect(decide(game, wrong(game), seeded(2))).toBe(false)
      expect(game).toMatchObject({ floor: 0, anomaly: null })
    }
  })
})

describe('floor planning over many nights', () => {
  const nights = Array.from({ length: 400 }, (_, seed) => {
    const random = seeded(seed)
    const mistakes = seeded(seed + 5000)
    const game = newGame()
    const seen: Game['anomaly'][] = []
    for (let i = 0; i < 80 && game.floor < ROOF; i++) {
      decide(game, mistakes() < 0.7 ? right(game) : wrong(game), random)
      if (game.floor > 0 && game.floor < ROOF) seen.push(game.anomaly)
    }
    return { game, seen }
  })

  it('starts with a normal floor, then an obvious anomaly', () => {
    for (const { seen } of nights) {
      if (seen.length < 2) continue
      expect(seen[0]).toBeNull()
      expect(ANOMALIES.find((a) => a.id === seen[1])?.difficulty).toBe(1)
    }
  })

  it('never repeats the same outcome four times in a row', () => {
    for (const { game } of nights) expect(game.history.map(Number).join('')).not.toMatch(/0000|1111/)
  })

  it('holds the dangerous anomalies back for the first four floors', () => {
    for (const { seen } of nights) expect(seen.slice(0, 4).filter((id) => id && DANGERS.includes(id))).toEqual([])
  })

  it('uses every anomaly', () => {
    const ids = new Set(nights.flatMap(({ seen }) => seen.filter((id) => id !== null)))
    expect(ids.size).toBe(ANOMALIES.length)
  })
})
