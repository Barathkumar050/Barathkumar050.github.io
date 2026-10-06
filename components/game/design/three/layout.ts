import type { BikeSpec } from '@/lib/game/spec'
import type { Vec3 } from './prims'

/** Key anchor points of the chassis, all derived from category + parts. */
export interface Geo {
  rf: number
  rr: number
  tyreF: number
  tyreR: number
  fx: number
  rx: number
  head: Vec3
  rake: number
  forkLen: number
  pivot: Vec3
  seatY: number
  tankTop: number
  crank: Vec3
  barsY: number
  tall: boolean
}

export function layoutFor(spec: BikeSpec): Geo {
  const c = spec.category
  const scooter = c === 'scooter'
  const tyre = { commuter: 0.075, touring: 0.085, sport: 0.088, track: 0.092, offroad: 0.095 }[spec.tires]
  const rf = scooter ? 0.21 : c === 'offroad' ? 0.37 : c === 'adventure' ? 0.36 : c === 'cruiser' ? 0.35 : 0.335
  const rr = scooter ? 0.21 : c === 'offroad' ? 0.33 : c === 'cruiser' ? 0.33 : 0.33
  const fx = scooter ? 0.56 : c === 'cruiser' ? 0.88 : c === 'touring' ? 0.8 : 0.76
  const rx = scooter ? -0.6 : c === 'cruiser' ? -0.8 : c === 'touring' ? -0.76 : -0.72
  const rake = scooter ? 0.47 : c === 'cruiser' ? 0.56 : c === 'sport' ? 0.42 : c === 'offroad' || c === 'adventure' ? 0.49 : 0.47
  const headY = scooter ? 0.86 : c === 'cruiser' ? 0.82 : c === 'offroad' || c === 'adventure' ? 1.02 : c === 'sport' ? 0.9 : 0.94
  const headX = fx - (headY - rf) * Math.tan(rake)
  const forkLen = Math.hypot(fx - headX, headY - rf)
  const pivot: Vec3 = [scooter ? -0.3 : -0.18, scooter ? 0.3 : c === 'cruiser' ? 0.36 : 0.44, 0]
  const seatY = scooter ? 0.72 : c === 'cruiser' ? 0.64 : c === 'offroad' ? 0.96 : c === 'adventure' ? 0.9 : c === 'sport' ? 0.82 : 0.8
  const tankTop = c === 'cruiser' ? 0.86 : c === 'sport' ? 0.95 : c === 'offroad' || c === 'adventure' ? 1.0 : 0.96
  const crank: Vec3 = [scooter ? -0.3 : 0.02, scooter ? 0.28 : c === 'cruiser' ? 0.33 : 0.36, 0]
  return { rf, rr, tyreF: tyre, tyreR: tyre + (c === 'sport' || c === 'naked' ? 0.015 : 0), fx, rx, head: [headX, headY, 0], rake, forkLen, pivot, seatY, tankTop, crank, barsY: headY + 0.1, tall: c === 'offroad' || c === 'adventure' }
}
