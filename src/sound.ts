const LAMP_VOLUME = 0.25

export async function loadLampRecording(): Promise<ArrayBuffer> {
  const response = await fetch(`${import.meta.env.BASE_URL}assets/lamp-buzz.wav`)
  return response.arrayBuffer()
}

export class Sound {
  private ctx = new AudioContext()
  private out = this.ctx.createGain()
  private noise: AudioBuffer
  private lamps = this.ctx.createGain()

  constructor(lampRecording: ArrayBuffer) {
    this.out.gain.value = 0.5
    this.out.connect(this.ctx.destination)
    this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate)
    const data = this.noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

    this.lamps.gain.value = 0
    this.lamps.connect(this.out)
    void this.startLamps(lampRecording)
  }

  private async startLamps(recording: ArrayBuffer) {
    const source = this.ctx.createBufferSource()
    source.buffer = await this.ctx.decodeAudioData(recording)
    source.loop = true
    source.connect(this.lamps)
    source.start()
  }

  buzz(level: number) {
    this.lamps.gain.setTargetAtTime(level * LAMP_VOLUME, this.ctx.currentTime, 0.03)
  }

  resume() {
    void this.ctx.resume()
  }

  private thud(cutoff: number, length: number, volume: number, delay = 0) {
    const at = this.ctx.currentTime + delay
    const source = this.ctx.createBufferSource()
    const filter = this.ctx.createBiquadFilter()
    const gain = this.ctx.createGain()
    source.buffer = this.noise
    filter.frequency.value = cutoff
    gain.gain.setValueAtTime(volume, at)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
    source.connect(filter).connect(gain).connect(this.out)
    source.start(at, Math.random() * 0.5, length)
  }

  step() {
    this.thud(420, 0.11, 0.35)
  }

  strangeStep() {
    this.thud(260, 0.16, 0.7)
    this.thud(2600, 0.07, 0.12, 0.05)
  }

  arrive() {
    this.thud(300, 0.18, 0.9)
    this.doors()
  }

  doors() {
    this.thud(700, 0.8, 0.3)
  }

  ride(seconds: number) {
    const at = this.ctx.currentTime
    const source = this.ctx.createBufferSource()
    const filter = this.ctx.createBiquadFilter()
    const gain = this.ctx.createGain()
    source.buffer = this.noise
    source.loop = true
    filter.frequency.value = 110
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(0.7, at + 0.5)
    gain.gain.setValueAtTime(0.7, at + seconds - 0.5)
    gain.gain.linearRampToValueAtTime(0, at + seconds)
    source.connect(filter).connect(gain).connect(this.out)
    source.start(at)
    source.stop(at + seconds)
  }

  knock(volume: number) {
    for (const delay of [0, 0.26, 0.52]) this.thud(240, 0.16, 2.2 * volume, delay)
  }

  lampOff() {
    this.thud(1500, 0.07, 0.8)
    this.thud(130, 0.4, 1.2)
  }

  handle() {
    this.thud(1900, 0.05, 0.5)
    this.thud(900, 0.09, 0.5, 0.2)
  }
}
