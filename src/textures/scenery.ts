import { randomFrom, softened, texture, type Paint } from './canvas'

export const paintingTexture = () =>
  texture('painting', 768, 576, (g, w, h) => {
    const next = randomFrom(11)
    const color = (x: number, y: number): [number, number, number] => {
      const hill = 0.47 - 0.13 * Math.sin(x * 3.4 + 0.6) - 0.03 * Math.sin(x * 17)
      if (y < hill && y < 0.52) return [214 - 60 * y, 176 - 40 * y, 132 + 60 * y]
      if (y < 0.52) return [84 + 30 * x, 88, 78]
      const glint = Math.exp(-(((x - 0.62) / 0.09) ** 2)) * (next() < 0.5 ? 1 : 0)
      return [52 + 120 * glint, 82 + 80 * glint, 96 + 20 * glint - 40 * (y - 0.5)]
    }
    g.lineCap = 'round'
    for (let i = 0; i < 9000; i++) {
      const x = next()
      const y = next()
      const shade = 0.82 + 0.36 * next()
      const [r, gr, b] = color(x, y).map((c) => c * shade)
      g.strokeStyle = `rgba(${r},${gr},${b},0.8)`
      g.lineWidth = 3 + next() * 7
      const tilt = (next() - 0.5) * (y > 0.52 ? 0.15 : 0.9)
      const length = 10 + next() * 26
      g.beginPath()
      g.moveTo(x * w, y * h)
      g.lineTo(x * w + Math.cos(tilt) * length, y * h + Math.sin(tilt) * length)
      g.stroke()
    }
  })

const paintFootprint: Paint = (g, _, h) => {
  g.fillStyle = 'rgba(20,13,8,0.95)'
  g.beginPath()
  g.ellipse(66, 88, 33, 66, 0.08, 0, Math.PI * 2)
  g.ellipse(58, 206, 25, 32, 0, 0, Math.PI * 2)
  g.fill()
  g.globalCompositeOperation = 'destination-out'
  for (let y = 34; y < h - 24; y += 13) g.fillRect(20, y, 90, 3.5)
}

export const footprintTexture = () => texture('footprint', 128, 256, softened(2, paintFootprint))

export const contactTexture = () =>
  texture('contact', 128, 128, (g) => {
    const fade = g.createRadialGradient(64, 64, 4, 64, 64, 64)
    fade.addColorStop(0, 'rgba(0,0,0,0.6)')
    fade.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = fade
    g.fillRect(0, 0, 128, 128)
  })

export type View = 'night' | 'day' | 'watched'

const paintPersonBehindWindow = (g: CanvasRenderingContext2D, x: number, y: number) => {
  g.fillStyle = '#080605'
  g.beginPath()
  g.arc(x + 11, y + 9.5, 3.6, 0, Math.PI * 2)
  g.ellipse(x + 11, y + 23, 6.4, 9, 0, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#0b0f17'
  g.fillRect(x - 2, y + 26, 26, 8)
}

const paintView = (kind: View): Paint => (g) => {
  g.scale(2, 2)
  const next = randomFrom(5)
  const isDay = kind === 'day'
  const sky = g.createLinearGradient(0, 100, 0, 700)
  sky.addColorStop(0, isDay ? '#7fb0dd' : '#05080f')
  sky.addColorStop(1, isDay ? '#e8eef0' : '#05080f')
  g.fillStyle = sky
  g.fillRect(0, 0, 1024, 1024)
  for (const [left, top, width] of [[60, 260, 330], [470, 120, 400]]) {
    g.fillStyle = isDay ? '#b3a994' : '#0b0f17'
    g.fillRect(left, top, width, 1024)
    for (let y = top + 24; y < 1024; y += 46) {
      for (let x = left + 18; x < left + width - 30; x += 44) {
        const lit = next()
        const lamp = `rgba(255,${170 + 50 * next()},100,${0.5 + 0.5 * next()})`
        if (isDay) g.fillStyle = lit < 0.3 ? '#8fa3b0' : '#46525c'
        else g.fillStyle = lit < 0.16 || kind === 'watched' ? lamp : lit < 0.2 ? '#7fa2c8' : '#10151f'
        g.fillRect(x, y, 22, 26)
        if (kind === 'watched') paintPersonBehindWindow(g, x, y)
      }
    }
  }
}

export const viewTexture = (kind: View) =>
  texture(`view-${kind}`, 2048, 2048, softened(kind === 'watched' ? 1.5 : 6, paintView(kind)))
