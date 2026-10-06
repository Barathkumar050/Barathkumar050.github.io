'use client'

let ctx: AudioContext | null = null
let enabled = true

function getCtx() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function setAudioEnabled(v: boolean) {
  enabled = v
  if (!v) stopEngine()
}

function blip(freq: number, duration: number, type: OscillatorType = 'square', gain = 0.05) {
  if (!enabled) return
  const c = getCtx()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, c.currentTime)
  g.gain.setValueAtTime(gain, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration)
  o.connect(g).connect(c.destination)
  o.start()
  o.stop(c.currentTime + duration)
}

export const sfx = {
  tap: () => blip(520, 0.06, 'square', 0.03),
  confirm: () => {
    blip(440, 0.08, 'triangle', 0.05)
    setTimeout(() => blip(660, 0.12, 'triangle', 0.05), 70)
  },
  cash: () => {
    blip(880, 0.07, 'sine', 0.05)
    setTimeout(() => blip(1320, 0.1, 'sine', 0.05), 60)
  },
  error: () => blip(160, 0.18, 'sawtooth', 0.04),
  month: () => blip(300, 0.04, 'sine', 0.02),
  achievement: () => {
    ;[523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.16, 'triangle', 0.05), i * 90))
  },
}

interface EngineVoice {
  oscs: OscillatorNode[]
  gain: GainNode
  lfo: OscillatorNode
}
let voice: EngineVoice | null = null

/**
 * Procedural engine note. Firing frequency = rpm / 60 * cylinders / 2 for a four-stroke.
 * Electric motors get a clean whine instead of a pulse train.
 */
export function startEngine(opts: { rpm: number; cylinders: number; electric: boolean }) {
  if (!enabled) return
  const c = getCtx()
  if (!c) return
  stopEngine()
  const gain = c.createGain()
  gain.gain.value = 0.0001
  gain.gain.linearRampToValueAtTime(opts.electric ? 0.05 : 0.12, c.currentTime + 0.4)
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = opts.electric ? 4000 : 900
  const oscs: OscillatorNode[] = []
  const firing = opts.electric ? (opts.rpm / 60) * 6 : ((opts.rpm / 60) * opts.cylinders) / 2
  const types: OscillatorType[] = opts.electric ? ['sine', 'triangle'] : ['sawtooth', 'square', 'triangle']
  types.forEach((type, i) => {
    const o = c.createOscillator()
    o.type = type
    o.frequency.value = firing * (i === 0 ? 1 : i === 1 ? 0.5 : 2) * (opts.electric ? 1 + i * 0.5 : 1)
    o.connect(filter)
    o.start()
    oscs.push(o)
  })
  const lfo = c.createOscillator()
  const lfoGain = c.createGain()
  lfo.frequency.value = opts.electric ? 0.5 : firing / 8
  lfoGain.gain.value = opts.electric ? 2 : 14
  lfo.connect(lfoGain)
  oscs.forEach((o) => lfoGain.connect(o.frequency))
  lfo.start()
  filter.connect(gain).connect(c.destination)
  voice = { oscs, gain, lfo }
}

export function setEngineRpm(rpm: number, cylinders: number, electric: boolean) {
  if (!voice || !ctx) return
  const firing = electric ? (rpm / 60) * 6 : ((rpm / 60) * cylinders) / 2
  voice.oscs.forEach((o, i) => {
    o.frequency.setTargetAtTime(firing * (i === 0 ? 1 : i === 1 ? 0.5 : 2) * (electric ? 1 + i * 0.5 : 1), ctx!.currentTime, 0.08)
  })
}

export function stopEngine() {
  if (!voice || !ctx) return
  const v = voice
  voice = null
  v.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12)
  setTimeout(() => {
    v.oscs.forEach((o) => o.stop())
    v.lfo.stop()
  }, 400)
}
