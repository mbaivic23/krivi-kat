import { ANOMALIES, type AnomalyId } from './anomalies'

export const ROOF = 8
export const DANGERS: readonly AnomalyId[] = ['lightsOut', 'otherYou']
const FIRST_DANGER_VISIT = 4

export type Direction = 'onward' | 'back'

export interface Game {
  floor: number
  anomaly: AnomalyId | null
  history: boolean[]
  used: AnomalyId[]
  failStreak: number
}

export type Random = () => number

function pick<T>(items: readonly T[], random: Random): T {
  return items[Math.floor(random() * items.length)]
}

export function newGame(): Game {
  return { floor: 0, anomaly: null, history: [], used: [], failStreak: 0 }
}

export function decide(game: Game, direction: Direction, random: Random): boolean {
  const correct = (direction === 'back') === (game.anomaly !== null)
  if (correct) {
    game.floor += 1
    if (game.floor > 1) game.failStreak = 0
  } else {
    game.floor = 0
    game.failStreak += 1
  }
  game.anomaly = game.floor === 0 || game.floor === ROOF ? null : planFloor(game, random)
  return correct
}

function planFloor(game: Game, random: Random): AnomalyId | null {
  const { history } = game
  const lastThree = history.slice(-3)
  let wrong = random() < 0.5
  if (history.length === 0) wrong = false
  else if (history.length === 1) wrong = true
  else if (lastThree.length === 3 && lastThree.every((w) => w === lastThree[0])) wrong = !lastThree[0]
  const anomaly = wrong ? pickAnomaly(game, random) : null
  history.push(wrong)
  return anomaly
}

function pickAnomaly(game: Game, random: Random): AnomalyId {
  const first = !game.history.includes(true)
  const hardest = first || game.failStreak >= 2 ? 1 : game.floor < 3 ? 2 : 3
  const allowed = ANOMALIES.filter(
    (a) => a.difficulty <= hardest && (!DANGERS.includes(a.id) || game.history.length >= FIRST_DANGER_VISIT),
  )
  const { difficulty } = pick(allowed, random)
  const pool = allowed.filter((a) => a.difficulty === difficulty)

  let fresh = pool.filter((a) => !game.used.includes(a.id))
  if (fresh.length === 0) {
    game.used = game.used.filter((id) => !pool.some((a) => a.id === id))
    fresh = pool
  }
  const { id } = pick(fresh, random)
  game.used.push(id)
  return id
}
