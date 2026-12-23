import * as THREE from 'three'
import { ANOMALIES, type AnomalyId } from './anomalies'
import { Assets } from './assets'
import { PlayLog } from './log'
import { EYE_HEIGHT, Player } from './player'
import { Post } from './post'
import { decide, newGame, ROOF, type Direction } from './rules'
import { loadLampRecording, Sound } from './sound'
import { floorName } from './textures/signs'
import { LAMP_GAP, RESTLESS_DOOR_Z } from './world/layout'
import { World } from './world/world'

type Phase = 'start' | 'opening' | 'floor' | 'closing' | 'riding' | 'paused' | 'end'

const DOOR_SECONDS = 0.9
const RIDE_SECONDS = 3
const DEPTH_THAT_CLOSES_DOORS = 0.95
const DEPTH_OUTSIDE_LIFT = -1
const DARKNESS_STARTS_AT_Z = -9
const SECONDS_TO_FIRST_LAMP = 2
const SECONDS_PER_LAMP = 1.5
const SECONDS_TO_ESCAPE = 1.2
const OTHER_GUARD_REACH = 6

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!

const params = new URLSearchParams(location.search)
const look = params.has('look')
  ? new Set(params.get('look')!.split(',').filter((id): id is AnomalyId => ANOMALIES.some((a) => a.id === id)))
  : null

const canvas = $<HTMLCanvasElement>('#view')
const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.98

const [assets, lampRecording] = await Promise.all([Assets.load(), loadLampRecording()])
const world = new World(assets)
let sound: Sound | null = null
const player = new Player(world, () => sound?.step())
const post = new Post(renderer, world.scene, player.camera)

let game = newGame()
let log = new PlayLog()
let phase: Phase = 'start'
let resumeTo: Phase = 'floor'
let clock = 0
let phaseStarted = 0
let floorStarted = 0
let hasLeft = false
let direction: Direction = 'back'
let nextKnock = 0
let byHandle = false
let darknessStarted: number | null = null
let lampsOut = 0
let caughtFor = 0
let lowQuality = false

const shown = () => look ?? new Set(game.anomaly ? [game.anomaly] : [])

function setPhase(next: Phase) {
  phase = next
  phaseStarted = clock
}

function enterFloor() {
  world.buildFloor(game.floor, shown())
  hasLeft = false
  darknessStarted = null
  lampsOut = 0
  caughtFor = 0
  nextKnock = clock + RIDE_SECONDS + 1.5
}

function showScreen(id: 'start' | 'pause' | 'end' | null) {
  $('#screen').hidden = id === null
  $('#hud').hidden = id !== null
  $('#display').textContent = floorName(game.floor)
  for (const name of ['start', 'pause', 'end']) $(`#${name}`).hidden = name !== id
}

function lockPointer() {
  Promise.resolve(canvas.requestPointerLock()).catch(() => {})
}

function standInCab() {
  player.position.set(0, EYE_HEIGHT, 1.25)
  player.yaw = player.pitch = 0
}

function startNight() {
  lowQuality = $<HTMLInputElement>('#low').checked
  world.guardName = $<HTMLInputElement>('#name').value.trim() || 'Čuvar'
  world.setLowQuality(lowQuality)
  post.setGrain(!$<HTMLInputElement>('#steady').checked)
  resize()
  sound ??= new Sound(lampRecording)
  sound.resume()
  game = newGame()
  log = new PlayLog()
  standInCab()
  world.liftOpen = 0
  enterFloor()
  showScreen(null)
  setPhase('opening')
  lockPointer()
}

function ride() {
  const { floor, anomaly } = game
  const seconds = Math.round((clock - floorStarted) * 10) / 10
  const correct = decide(game, direction, Math.random)
  log.entries.push({ floor, anomaly, direction, correct, seconds })
  if (game.floor === ROOF) {
    setPhase('end')
    showScreen('end')
    document.exitPointerLock()
    return
  }
  enterFloor()
  sound!.ride(RIDE_SECONDS)
  setPhase('riding')
}

function pause() {
  if (phase === 'start' || phase === 'paused' || phase === 'end') return
  resumeTo = phase
  phase = 'paused'
  showScreen('pause')
}

function updatePhase() {
  const elapsed = clock - phaseStarted
  if (phase === 'floor') {
    const { end, depth } = player.cab
    if (end === 'far' || depth < DEPTH_OUTSIDE_LIFT) hasLeft = true
    if (!hasLeft || depth < DEPTH_THAT_CLOSES_DOORS) return
    direction = end === 'far' ? 'onward' : 'back'
    sound!.doors()
    setPhase('closing')
  } else if (phase === 'closing') {
    world.liftOpen = Math.max(0, 1 - elapsed / DOOR_SECONDS)
    if (world.liftOpen > 0) return
    if (player.cab.end === 'far') player.moveToNearCab()
    ride()
  } else if (phase === 'riding' && elapsed >= RIDE_SECONDS) {
    sound!.arrive()
    setPhase('opening')
  } else if (phase === 'opening') {
    world.liftOpen = Math.min(1, elapsed / DOOR_SECONDS)
    if (world.liftOpen < 1) return
    floorStarted = clock
    setPhase('floor')
  }
}

function near(z: number, range: number) {
  return Math.max(0, 1 - Math.abs(player.position.z - z) / range)
}

function updateEvents(dt: number) {
  const visible = shown()
  if (visible.has('knocking') && clock > nextKnock) {
    sound!.knock(0.25 + 0.75 * near(RESTLESS_DOOR_Z, 12))
    world.knock(clock)
    nextKnock = clock + 4
  }
  if (visible.has('movingHandle')) {
    const close = near(RESTLESS_DOOR_Z, 1.8) > 0
    if (close && !byHandle) sound!.handle()
    byHandle = close
  }
  if (world.followPlayer(dt, player.position)) sound!.strangeStep()
  if (visible.has('lightsOut')) updateDarkness(dt)
  if (visible.has('otherYou')) {
    const isCaught = caughtFor > 0 || world.distanceToOtherGuard(player.position) < OTHER_GUARD_REACH
    swallow(isCaught, dt * 2)
  }
}

function updateDarkness(dt: number) {
  if (darknessStarted === null) {
    if (player.position.z < DARKNESS_STARTS_AT_Z) darknessStarted = clock
    return
  }
  const due = Math.floor((clock - darknessStarted - SECONDS_TO_FIRST_LAMP) / SECONDS_PER_LAMP) + 1
  while (lampsOut < Math.min(due, world.length / LAMP_GAP)) {
    lampsOut += 1
    world.darkFrom = -world.length + lampsOut * LAMP_GAP
    sound!.lampOff()
  }
  swallow(player.position.z < world.darkFrom, dt)
}

function swallow(inDanger: boolean, dt: number) {
  caughtFor = inDanger ? caughtFor + dt : 0
  if (caughtFor < SECONDS_TO_ESCAPE || look) return
  direction = 'onward'
  standInCab()
  world.liftOpen = 0
  ride()
}

function resize() {
  const ratio = lowQuality ? 1 : Math.min(devicePixelRatio, 1.5)
  renderer.setPixelRatio(ratio)
  renderer.setSize(innerWidth, innerHeight, false)
  post.setSize(innerWidth, innerHeight, ratio)
  player.camera.aspect = innerWidth / innerHeight
  player.camera.updateProjectionMatrix()
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

function lookAround() {
  const sway = reducedMotion.matches || $<HTMLInputElement>('#steady').checked ? 0 : Math.sin(clock * 0.22)
  player.yaw = 0.3 + sway * 0.05
  player.pitch = -0.02
}

let last = performance.now()

function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  if (phase !== 'paused') clock += dt
  if (phase !== 'start' && phase !== 'paused' && phase !== 'end') {
    player.update(dt)
    updatePhase()
    if (phase === 'floor') updateEvents(dt)
  }
  world.update(clock, !$<HTMLInputElement>('#steady').checked, player.position, player.yaw)
  sound?.buzz(phase === 'paused' || phase === 'end' ? 0 : world.buzzAt(player.position))
  if (phase === 'start') lookAround()
  $('#fade').style.opacity = String(Math.min(1, caughtFor / SECONDS_TO_ESCAPE))
  player.aim()
  world.renderPicture(renderer)
  post.render(clock)
  requestAnimationFrame(frame)
}

addEventListener('resize', resize)
addEventListener('mousemove', (e) => {
  if (document.pointerLockElement || (e.buttons && phase !== 'start')) player.look(e.movementX, e.movementY)
})
canvas.addEventListener('click', () => {
  if (!document.pointerLockElement) lockPointer()
})
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement) pause()
})
$('#name').addEventListener('keydown', (e) => {
  if (e.code === 'Enter' && !$<HTMLButtonElement>('#play').disabled) startNight()
})
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') pause()
})
$('#play').addEventListener('click', startNight)
$('#again').addEventListener('click', startNight)
$('#resume').addEventListener('click', () => {
  phase = resumeTo
  showScreen(null)
  lockPointer()
})
for (const button of document.querySelectorAll<HTMLElement>('[data-download]')) {
  button.hidden = !params.has('zapis')
  button.addEventListener('click', () => log.download())
}

world.liftOpen = 1
player.position.z = -0.4
resize()
world.buildFloor(0, new Set())
world.update(0, false, player.position, player.yaw)
world.captureAmbient(renderer)
enterFloor()
$<HTMLButtonElement>('#play').disabled = false
$('#play span').textContent = 'Počni smjenu'
canvas.classList.add('ready')
requestAnimationFrame(frame)

if (import.meta.env.DEV) {
  Object.assign(window, { krivi: { player, world, renderer, post, state: () => ({ phase, game, log: log.entries }) } })
}
