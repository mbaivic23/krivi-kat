import { ROOF } from '../rules'
import { texture, type Paint } from './canvas'

export const numberTexture = (n: number) =>
  texture(`number-${n}`, 128, 128, (g, w, h) => {
    g.fillStyle = '#d9b95c'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#23180f'
    g.font = 'bold 96px Georgia, serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(String(n), w / 2, h / 2 + 6)
  })

const MATS: Paint[] = [
  (g, w, h) => {
    g.fillStyle = '#5a1f18'
    for (const [x, width] of [[34, 40], [92, 14], [124, 14], [w - 74, 40], [w - 106, 14], [w - 138, 14]]) g.fillRect(x, 0, width, h)
  },
  (g, w, h) => {
    g.strokeStyle = '#1d2f27'
    g.lineWidth = 13
    for (let x = -h; x < w + h; x += 75) {
      g.beginPath()
      g.moveTo(x, 0)
      g.lineTo(x + h, h)
      g.moveTo(x + h, 0)
      g.lineTo(x, h)
      g.stroke()
    }
  },
  (g, w, h) => {
    g.strokeStyle = '#1f1712'
    g.lineWidth = 15
    for (let i = 24; i < h / 2; i += 38) g.strokeRect(i, i, w - 2 * i, h - 2 * i)
  },
  (g, w, h) => {
    g.fillStyle = '#23303f'
    const size = h / 6
    for (let row = 0; row < 6; row++) for (let x = row % 2; x * size < w; x += 2) g.fillRect(x * size, row * size, size, size)
  },
  (g, w, h) => {
    g.strokeStyle = '#4a2a14'
    g.lineWidth = 16
    for (let y = -40; y < h + 60; y += 46) {
      g.beginPath()
      for (let x = 0; x <= w; x += 64) g.lineTo(x, y + ((x / 64) % 2) * 40)
      g.stroke()
    }
  },
  (g, w, h) => {
    g.strokeStyle = '#3b1a26'
    g.lineWidth = 15
    for (const x of [0, w / 2, w]) {
      for (let r = 24; r < h * 0.86; r += 42) {
        g.beginPath()
        g.arc(x, h, r, Math.PI, 0)
        g.stroke()
      }
    }
  },
]

export const matTexture = (flat: number) =>
  texture(`mat-${flat}`, 512, 300, (g, w, h) => {
    g.globalAlpha = 0.88
    MATS[(flat - 1) % MATS.length](g, w, h)
  })

export const speakingMatTexture = () =>
  texture('mat-speaking', 512, 300, (g, w) => {
    g.fillStyle = 'rgba(24,17,12,0.92)'
    g.font = 'bold 76px Georgia, serif'
    g.textAlign = 'center'
    g.fillText('NE OKREĆI', w / 2, 134)
    g.fillText('SE', w / 2, 228)
  })

export const bellsTexture = ({ everybody, last }: { everybody?: string; last?: string }) =>
  texture(`bells-${everybody}-${last}`, 256, 384, (g, w, h) => {
    g.fillStyle = '#9a9a92'
    g.fillRect(0, 0, w, h)
    const names = ['Babić', 'Zorić', 'Vuk', 'Kos', 'Perković', last ?? 'Lončar']
    names.forEach((name, i) => {
      const y = 18 + i * 60
      g.fillStyle = '#f4ecd2'
      g.fillRect(16, y, 168, 46)
      g.fillStyle = '#1d1a15'
      g.font = '30px Georgia, serif'
      g.textBaseline = 'middle'
      g.fillText(`${i + 1} ${everybody ?? name}`, 24, y + 25, 152)
      g.beginPath()
      g.arc(218, y + 23, 16, 0, Math.PI * 2)
      g.fill()
    })
  })

const NOTICES = {
  normal: ['30. rujna', 'od 8 do 12 sati neće biti', 'vode zbog zamjene cijevi.'],
  badDate: ['31. rujna', 'od 8 do 12 sati neće biti', 'vode zbog zamjene cijevi.'],
  guard: ['noćni čuvar', 'od noćas više neće', 'izlaziti iz zgrade.'],
}

export const noticeTexture = (kind: keyof typeof NOTICES) =>
  texture(`notice-${kind}`, 384, 512, (g, w, h) => {
    g.fillStyle = '#f1ead6'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#231f1a'
    g.textAlign = 'center'
    g.font = 'bold 48px Georgia, serif'
    g.fillText('OBAVIJEST', w / 2, 70)
    g.font = '25px Georgia, serif'
    g.fillText('Obavještavamo stanare da', w / 2, 135)
    const [subject, ...rest] = NOTICES[kind]
    g.font = `bold ${kind === 'guard' ? 54 : 62}px Georgia, serif`
    g.fillText(subject, w / 2, 210)
    g.font = '25px Georgia, serif'
    const lines = [...rest, '', 'Molimo za razumijevanje.', '', 'Kućni savjet']
    lines.forEach((line, i) => g.fillText(line, w / 2, 265 + i * 38))
  })

export const closedSignTexture = () =>
  texture('closed', 512, 256, (g, w, h) => {
    g.fillStyle = '#e8dfc6'
    g.fillRect(0, 0, w, h)
    g.strokeStyle = g.fillStyle = '#8c1d14'
    g.lineWidth = 10
    g.strokeRect(16, 16, w - 32, h - 32)
    g.textAlign = 'center'
    g.font = 'bold 62px Georgia, serif'
    g.fillText('STUBIŠTE', w / 2, 116)
    g.fillText('ZATVORENO', w / 2, 192)
  })

export const subtitleTexture = (line: string) =>
  texture(`subtitle-${line}`, 1024, 160, (g, w, h) => {
    g.fillStyle = '#000'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#fff'
    g.font = 'bold 104px Helvetica, Arial, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.shadowColor = '#7fa8ff'
    g.shadowBlur = 16
    g.fillText(line, w / 2, h / 2, w - 60)
  })

export const rulesTexture = () =>
  texture('rules', 700, 960, (g, w, h) => {
    g.fillStyle = '#e9e0c8'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#25201a'
    g.textAlign = 'center'
    g.font = 'bold 74px Georgia, serif'
    g.fillText('NOĆNA SMJENA', w / 2, 120)
    g.fillRect(70, 154, w - 140, 5)
    const paragraphs = [
      ['Ako je na katu sve uredno,', 'prođi do lifta na drugom kraju.'],
      ['Ako nešto nije kako treba,', 'vrati se u lift kojim si došao.'],
      ['Tko pogriješi, kreće', 'iz prizemlja.'],
      ['O greškama se', 'ne raspravlja.'],
    ]
    paragraphs.forEach((lines, i) => {
      g.font = `${i === 3 ? 'italic ' : ''}42px Georgia, serif`
      lines.forEach((line, j) => g.fillText(line, w / 2, 250 + i * 160 + j * 54))
    })
    g.font = '32px Georgia, serif'
    g.fillText('Kućni savjet', w / 2, 905)
  })

export const floorName = (floor: number) =>
  floor === 0 ? 'P' : floor === ROOF ? 'K' : String(floor)

export const displayTexture = (floor: number) =>
  texture(`display-${floor}`, 256, 128, (g, w, h) => {
    g.fillStyle = '#0a0302'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#ff5a26'
    g.font = 'bold 112px Menlo, Consolas, monospace'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(floorName(floor), w / 2, h / 2 + 6)
  })
