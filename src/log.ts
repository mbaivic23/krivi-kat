import type { AnomalyId } from './anomalies'
import type { Direction } from './rules'

export interface Entry {
  floor: number
  anomaly: AnomalyId | null
  direction: Direction
  correct: boolean
  seconds: number
}

export class PlayLog {
  readonly entries: Entry[] = []
  private started = new Date().toISOString()

  download() {
    const data = JSON.stringify({ started: this.started, entries: this.entries }, null, 2)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
    link.download = `krivi-kat-${this.started.slice(0, 19).replaceAll(':', '-')}.json`
    link.click()
    URL.revokeObjectURL(link.href)
  }
}
