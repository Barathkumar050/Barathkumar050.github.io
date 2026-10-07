'use client'

/**
 * Game audio: procedural UI sounds, a generative workshop-radio music loop and
 * sampled engine notes. Engine samples are real motorcycle recordings
 * (Wikimedia Commons, CC) under /public/audio/engines; rpm is mapped to
 * playbackRate and the exhaust choice shapes the tone with a filter + drive.
 */

let ctx: AudioContext | null = null
let soundOn = true
let musicOn = true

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
  soundOn = v
  if (!v) stopEngine()
}

export function setMusicEnabled(v: boolean) {
  musicOn = v
  if (!v) stopMusic()
  else if (musicWanted) startMusic()
}

/* ------------------------------------------------------------------ */
/* UI sounds                                                           */
/* ------------------------------------------------------------------ */

function tone(freq: number, duration: number, type: OscillatorType = 'sine', gain = 0.05, opts: { slide?: number; delay?: number; attack?: number } = {}) {
  if (!soundOn) return
  const c = getCtx()
  if (!c) return
  const t0 = c.currentTime + (opts.delay ?? 0)
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t0)
  if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.slide), t0 + duration)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.linearRampToValueAtTime(gain, t0 + (opts.attack ?? 0.006))
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  o.connect(g).connect(c.destination)
  o.start(t0)
  o.stop(t0 + duration + 0.02)
}

function noise(duration: number, gain = 0.03, freq = 1800, delay = 0) {
  if (!soundOn) return
  const c = getCtx()
  if (!c) return
  const len = Math.floor(c.sampleRate * duration)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = freq
  f.Q.value = 0.8
  const g = c.createGain()
  g.gain.value = gain
  src.connect(f).connect(g).connect(c.destination)
  src.start(c.currentTime + delay)
}

export const sfx = {
  /** Soft glassy tap for every button. */
  tap: () => {
    tone(1250, 0.05, 'sine', 0.035, { slide: 900 })
    noise(0.03, 0.012, 3200)
  },
  /** Page / section change swoosh. */
  swipe: () => {
    noise(0.14, 0.02, 1200)
    tone(520, 0.12, 'sine', 0.02, { slide: 880 })
  },
  /** Part equipped: a short mechanical clunk + chime. */
  equip: () => {
    noise(0.05, 0.05, 420)
    tone(660, 0.14, 'triangle', 0.045, { delay: 0.03 })
    tone(990, 0.16, 'triangle', 0.035, { delay: 0.08 })
  },
  confirm: () => {
    tone(523, 0.1, 'triangle', 0.05)
    tone(784, 0.14, 'triangle', 0.05, { delay: 0.08 })
    tone(1047, 0.22, 'triangle', 0.045, { delay: 0.16 })
  },
  cash: () => {
    tone(1319, 0.08, 'sine', 0.05)
    tone(1760, 0.12, 'sine', 0.05, { delay: 0.06 })
    tone(2637, 0.18, 'sine', 0.035, { delay: 0.12 })
  },
  purchase: () => {
    tone(880, 0.08, 'triangle', 0.05)
    tone(1109, 0.08, 'triangle', 0.05, { delay: 0.07 })
    tone(1319, 0.08, 'triangle', 0.05, { delay: 0.14 })
    tone(1760, 0.3, 'sine', 0.05, { delay: 0.21 })
  },
  error: () => {
    tone(220, 0.16, 'sawtooth', 0.03, { slide: 150 })
    tone(165, 0.22, 'square', 0.02, { delay: 0.1 })
  },
  month: () => tone(420, 0.05, 'sine', 0.015, { slide: 380 }),
  achievement: () => {
    ;[523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.26, 'triangle', 0.05, { delay: i * 0.09 }))
    noise(0.4, 0.015, 5000, 0.3)
  },
  reveal: () => {
    noise(0.3, 0.03, 900)
    tone(392, 0.4, 'sine', 0.04, { slide: 784, attack: 0.05 })
  },
}

/* ------------------------------------------------------------------ */
/* Music: generative "workshop radio" loop                             */
/* ------------------------------------------------------------------ */

let musicWanted = false
let music: { master: GainNode; timer: number } | null = null

// Chill lo-fi progression in A minor, voiced as pads + a plucked arpeggio.
const PROGRESSION: number[][] = [
  [57, 60, 64, 67], // Am7
  [53, 57, 60, 64], // Fmaj7
  [48, 52, 55, 59], // Cmaj7
  [55, 59, 62, 65], // G7
]
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12)

function scheduleBar(c: AudioContext, master: GainNode, bar: number, at: number) {
  const chord = PROGRESSION[bar % PROGRESSION.length]
  const barLen = 60 / 84 * 4 // 84 bpm, 4/4
  // Pad
  chord.forEach((n, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    const f = c.createBiquadFilter()
    o.type = i % 2 ? 'triangle' : 'sine'
    o.frequency.value = midi(n - 12)
    o.detune.value = (i - 1.5) * 6
    f.type = 'lowpass'
    f.frequency.value = 900
    g.gain.setValueAtTime(0.0001, at)
    g.gain.linearRampToValueAtTime(0.045, at + 0.9)
    g.gain.setValueAtTime(0.045, at + barLen - 0.6)
    g.gain.linearRampToValueAtTime(0.0001, at + barLen + 0.2)
    o.connect(f).connect(g).connect(master)
    o.start(at)
    o.stop(at + barLen + 0.3)
  })
  // Bass
  const b = c.createOscillator()
  const bg = c.createGain()
  b.type = 'sine'
  b.frequency.value = midi(chord[0] - 24)
  bg.gain.setValueAtTime(0.0001, at)
  bg.gain.linearRampToValueAtTime(0.09, at + 0.05)
  bg.gain.exponentialRampToValueAtTime(0.0001, at + barLen * 0.9)
  b.connect(bg).connect(master)
  b.start(at)
  b.stop(at + barLen)
  // Plucked arpeggio, 8 notes per bar with a gentle swing
  const pattern = [0, 2, 1, 3, 2, 1, 3, 2]
  pattern.forEach((idx, k) => {
    if (bar % 4 === 3 && k > 5) return
    const t = at + (k / 8) * barLen + (k % 2 ? 0.03 : 0)
    const o = c.createOscillator()
    const g = c.createGain()
    const f = c.createBiquadFilter()
    o.type = 'triangle'
    o.frequency.value = midi(chord[idx] + 12)
    f.type = 'lowpass'
    f.frequency.setValueAtTime(2600, t)
    f.frequency.exponentialRampToValueAtTime(600, t + 0.3)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.05, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42)
    o.connect(f).connect(g).connect(master)
    o.start(t)
    o.stop(t + 0.5)
  })
  // Soft hi-hat ticks
  for (let k = 0; k < 8; k++) {
    const t = at + (k / 8) * barLen
    const len = Math.floor(c.sampleRate * 0.04)
    const buf = c.createBuffer(1, len, c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const s = c.createBufferSource()
    s.buffer = buf
    const f = c.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = 7000
    const g = c.createGain()
    g.gain.value = k % 2 ? 0.012 : 0.02
    s.connect(f).connect(g).connect(master)
    s.start(t)
  }
}

export function startMusic() {
  musicWanted = true
  if (!musicOn || music) return
  const c = getCtx()
  if (!c) return
  const master = c.createGain()
  master.gain.setValueAtTime(0.0001, c.currentTime)
  master.gain.linearRampToValueAtTime(0.5, c.currentTime + 2.5)
  const comp = c.createDynamicsCompressor()
  comp.threshold.value = -24
  comp.ratio.value = 4
  master.connect(comp).connect(c.destination)
  const barLen = (60 / 84) * 4
  let bar = 0
  let nextAt = c.currentTime + 0.1
  const pump = () => {
    while (nextAt < c.currentTime + 2.5) {
      scheduleBar(c, master, bar++, nextAt)
      nextAt += barLen
    }
  }
  pump()
  const timer = window.setInterval(pump, 800)
  music = { master, timer }
}

export function stopMusic() {
  musicWanted = false
  if (!music || !ctx) return
  const m = music
  music = null
  window.clearInterval(m.timer)
  m.master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4)
  setTimeout(() => m.master.disconnect(), 1800)
}

/** Duck the radio while an engine is running so the exhaust note is the star. */
function duckMusic(on: boolean) {
  if (!music || !ctx) return
  music.master.gain.setTargetAtTime(on ? 0.12 : 0.5, ctx.currentTime, 0.3)
}

/* ------------------------------------------------------------------ */
/* Engine samples                                                      */
/* ------------------------------------------------------------------ */

export type EngineSoundKind = 'single' | 'moped' | 'parallel' | 'v' | 'inline' | 'triple' | 'boxer' | 'electric' | 'twostroke'

const SAMPLE_FILE: Record<EngineSoundKind, string> = {
  single: '/audio/engines/single.ogg',
  moped: '/audio/engines/moped.ogg',
  parallel: '/audio/engines/parallel.ogg',
  v: '/audio/engines/v.ogg',
  inline: '/audio/engines/inline.ogg',
  triple: '/audio/engines/parallel.ogg',
  boxer: '/audio/engines/boxer.ogg',
  electric: '/audio/engines/electric.ogg',
  twostroke: '/audio/engines/twostroke.ogg',
}

/** Where in each recording the engine sits at a steady idle-ish note, so the loop is seamless. */
const LOOP_WINDOW: Partial<Record<EngineSoundKind, [number, number]>> = {
  single: [4, 12],
  moped: [3, 11],
  parallel: [2, 9],
  v: [5, 13],
  inline: [6, 14],
  boxer: [2, 10],
  electric: [0.5, 3.5],
  twostroke: [3, 10],
}

export interface ExhaustVoice {
  gain: number
  lowpass: number
  bass: number
  rate: number
}

const buffers = new Map<string, Promise<AudioBuffer>>()

function loadSample(kind: EngineSoundKind) {
  const c = getCtx()!
  const url = SAMPLE_FILE[kind]
  if (!buffers.has(url)) {
    buffers.set(
      url,
      fetch(url)
        .then((r) => r.arrayBuffer())
        .then((ab) => c.decodeAudioData(ab)),
    )
  }
  return buffers.get(url)!
}

export function preloadEngine(kind: EngineSoundKind) {
  if (typeof window === 'undefined' || !soundOn) return
  if (!getCtx()) return
  void loadSample(kind).catch(() => {})
}

interface EngineVoice {
  src: AudioBufferSourceNode
  gain: GainNode
  filter: BiquadFilterNode
  idleRpm: number
  rateMul: number
  electric: boolean
  token: number
}
let voice: EngineVoice | null = null
let voiceToken = 0

function makeDrive(c: AudioContext, amount: number) {
  const ws = c.createWaveShaper()
  const n = 1024
  const curve = new Float32Array(n)
  const k = amount * 40
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1
    curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x))
  }
  ws.curve = curve
  ws.oversample = '2x'
  return ws
}

/**
 * Start a sampled engine. `exhaust` opens up the tone: a stock muffler is a
 * muffled 1.4 kHz low-pass, a titanium race can runs almost unfiltered with
 * extra drive and bass.
 */
export async function startEngine(opts: { kind: EngineSoundKind; idleRpm: number; exhaust?: ExhaustVoice; electric?: boolean }) {
  if (!soundOn) return
  const c = getCtx()
  if (!c) return
  stopEngine()
  const token = ++voiceToken
  let buffer: AudioBuffer
  try {
    buffer = await loadSample(opts.kind)
  } catch {
    return
  }
  if (token !== voiceToken) return
  const ex = opts.exhaust ?? { gain: 0.6, lowpass: 1600, bass: 0, rate: 1 }
  const src = c.createBufferSource()
  src.buffer = buffer
  src.loop = true
  const win = LOOP_WINDOW[opts.kind]
  if (win && buffer.duration > win[1]) {
    src.loopStart = win[0]
    src.loopEnd = win[1]
  }
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = opts.electric ? 6000 : ex.lowpass
  filter.Q.value = 0.7
  const bass = c.createBiquadFilter()
  bass.type = 'lowshelf'
  bass.frequency.value = 160
  bass.gain.value = ex.bass * 1.5
  const drive = makeDrive(c, opts.electric ? 0 : Math.max(0, (ex.gain - 0.55) * 1.2))
  const gain = c.createGain()
  gain.gain.setValueAtTime(0.0001, c.currentTime)
  gain.gain.linearRampToValueAtTime(opts.electric ? 0.35 : 0.45 + ex.gain * 0.35, c.currentTime + 0.5)
  const rateMul = ex.rate
  src.playbackRate.value = 0.75 * rateMul
  src.playbackRate.linearRampToValueAtTime(1 * rateMul, c.currentTime + 0.6)
  src.connect(drive).connect(bass).connect(filter).connect(gain).connect(c.destination)
  src.start(0, win ? win[0] : 0)
  voice = { src, gain, filter, idleRpm: opts.idleRpm, rateMul, electric: !!opts.electric, token }
  duckMusic(true)
}

/** Map rpm to pitch: idle = native sample pitch, redline ≈ 2.1x. */
export function setEngineRpm(rpm: number) {
  if (!voice || !ctx) return
  const ratio = Math.max(0.6, Math.min(2.3, 0.55 + (rpm / voice.idleRpm) * 0.45))
  voice.src.playbackRate.setTargetAtTime(ratio * voice.rateMul, ctx.currentTime, 0.06)
  if (!voice.electric) voice.filter.frequency.setTargetAtTime(voice.filter.frequency.value * 0.7 + 600 * ratio, ctx.currentTime, 0.1)
}

export function stopEngine() {
  voiceToken++
  duckMusic(false)
  if (!voice || !ctx) return
  const v = voice
  voice = null
  v.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15)
  v.src.playbackRate.setTargetAtTime(0.5 * v.rateMul, ctx.currentTime, 0.3)
  setTimeout(() => {
    try {
      v.src.stop()
    } catch {
      /* already stopped */
    }
  }, 700)
}

export function engineRunning() {
  return !!voice
}
