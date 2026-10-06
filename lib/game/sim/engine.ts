import type { EngineDesign, EngineStats, Philosophy } from '../types'
import {
  BATTERY_SPECS,
  CAM_TYPES,
  COOLING,
  ENGINE_LAYOUTS,
  ENGINE_MATERIALS,
  FUEL_SYSTEMS,
  IGNITIONS,
  MOTOR_TYPES,
  TUNES,
  findOpt,
} from '../data/parts'

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export interface EngineContext {
  unlockedTech: string[]
  philosophy: Philosophy
  engineers: number
  engineerSkill: number
  rndLevel?: number
}

export function displacementCc(bore: number, stroke: number, cylinders: number) {
  return (Math.PI / 4) * bore * bore * stroke * cylinders / 1000
}

export function cylindersForLayout(layout: string): number[] {
  switch (layout) {
    case 'single':
      return [1]
    case 'parallel':
      return [2]
    case 'v':
      return [2, 4]
    case 'boxer':
      return [2]
    case 'inline3':
      return [3]
    case 'inline':
      return [4, 6]
    default:
      return [1]
  }
}

export function layoutLabel(layout: string, cylinders: number) {
  if (layout === 'single') return 'Single'
  if (layout === 'parallel') return 'Parallel Twin'
  if (layout === 'boxer') return 'Boxer Twin'
  if (layout === 'v') return cylinders === 4 ? 'V4' : 'V-Twin'
  if (layout === 'inline3') return 'Inline Triple'
  if (layout === 'inline') return `Inline-${cylinders}`
  return layout
}

/** Which recorded engine sample best matches a layout. */
export function engineSoundFor(e: Pick<EngineDesign, 'type' | 'layout' | 'cylinders'> & { stats?: { displacement?: number } }) {
  if (e.type === 'electric') return 'electric'
  if (e.layout === 'single') return (e.stats?.displacement ?? 200) < 125 ? 'moped' : 'single'
  if (e.layout === 'parallel') return 'parallel'
  if (e.layout === 'v') return 'v'
  if (e.layout === 'boxer') return 'boxer'
  if (e.layout === 'inline3') return 'triple'
  return 'inline'
}

export function calcEngineStats(e: Omit<EngineDesign, 'stats'>, ctx: EngineContext): EngineStats {
  if (e.type === 'electric') return calcElectric(e, ctx)

  const layout = findOpt(ENGINE_LAYOUTS, e.layout)
  const cam = findOpt(CAM_TYPES, e.cam)
  const cooling = findOpt(COOLING, e.cooling)
  const fuel = findOpt(FUEL_SYSTEMS, e.fuel)
  const ign = findOpt(IGNITIONS, e.ignition)
  const mat = findOpt(ENGINE_MATERIALS, e.material)
  const tune = findOpt(TUNES, e.tune)
  const parts = [layout, cam, cooling, fuel, ign, mat, tune]

  const disp = displacementCc(e.bore, e.stroke, e.cylinders)
  const ratio = e.bore / e.stroke
  const powerMods = parts.reduce((a, p) => a * (1 + (p.mods?.power ?? 0)), 1)
  const compFactor = 1 + (e.compression - 8) * 0.035
  const bsFactor = clamp(1 + (ratio - 1) * 0.5, 0.75, 1.35)
  const cylFactor = 1 + (e.cylinders - 1) * 0.06
  const valveFactor = e.valves === 4 ? 1.12 : 1
  const raceBonus = ctx.unlockedTech.includes('race_engineering') ? 1.05 : 1
  const philoPower = ctx.philosophy === 'performance' ? 1.08 : 1

  const hpPerLiter = 44 * powerMods * compFactor * bsFactor * cylFactor * valveFactor * raceBonus * philoPower
  const hp = (disp / 1000) * hpPerLiter

  const pistonSpeedBase: Record<string, number> = { ohv: 14, sohc: 17, dohc: 20, vvt: 21 }
  const tuneSpeed = e.tune === 'performance' ? 2.5 : e.tune === 'economy' ? -2.5 : 0
  const pistonSpeed = (pistonSpeedBase[e.cam] ?? 14) + tuneSpeed + (e.valves === 4 ? 1 : 0)
  const peakRpm = Math.round(((pistonSpeed * 60 * 1000) / (2 * e.stroke)) / 100) * 100
  const torque = (hp * 7121) / peakRpm * 1.18

  const weight =
    16 +
    disp * 0.072 +
    e.cylinders * 2.5 +
    parts.reduce((a, p) => a + p.weight, 0)

  const relMods = parts.reduce((a, p) => a + (p.mods?.reliability ?? 0), 0)
  const stress = (hpPerLiter - 80) * 0.12 + (e.compression - 9) * 2.5
  const engineerBonus = Math.min(10, ctx.engineers * 0.4 * ctx.engineerSkill)
  const philoRel = ctx.philosophy === 'reliability' ? 10 : ctx.philosophy === 'performance' ? -5 : 0
  const reliability = clamp(68 + relMods - stress + engineerBonus + philoRel, 20, 98)

  const econMods = parts.reduce((a, p) => a + (p.mods?.economy ?? 0), 0)
  const economy = 28 * Math.pow(0.5 / (disp / 1000), 0.45) * (1 + econMods) * (1 - clamp((e.compression - 9) * -0.02, -0.1, 0.1))

  const emissions = clamp(72 + disp / 60 - (e.fuel === 'efi' || e.fuel === 'efi2' ? 28 : 0) - (e.ignition === 'ecu' ? 8 : 0) - (e.cooling === 'liquid' ? 6 : 0) - (e.cam === 'vvt' ? 6 : 0), 5, 100)
  const noise = clamp(58 + hp * 0.14 - (e.cooling === 'liquid' ? 6 : 0) + (e.tune === 'performance' ? 6 : 0), 40, 100)
  const smoothness = clamp(48 + e.cylinders * 6 + parts.reduce((a, p) => a + (p.mods?.smoothness ?? 0), 0), 10, 100)

  const partCost = parts.reduce((a, p) => a + p.cost, 0)
  const costMult = ctx.philosophy === 'affordable' ? 0.92 : 1
  const unitCost = Math.round((180 + disp * 1.1 + e.cylinders * 120 + partCost + hp * 3) * costMult)
  const complexity = parts.filter((p) => p.tech).length
  const devCost = Math.round(40000 + disp * 60 + e.cylinders * 15000 + partCost * 25 + complexity * 12000)
  const rndSpeed = 1 + ((ctx.rndLevel ?? 1) - 1) * 0.12
  const devMonths = Math.max(2, Math.round((3 + e.cylinders * 0.5 + complexity * 0.4) / ((1 + ctx.engineers * 0.04 * ctx.engineerSkill) * rndSpeed)))

  const character =
    hpPerLiter > 130 ? 'Screaming high-revver' : torque / hp > 1.1 ? 'Torque monster' : economy > 40 ? 'Frugal workhorse' : smoothness > 75 ? 'Silky smooth' : 'Honest all-rounder'

  return {
    displacement: Math.round(disp),
    hp: Math.round(hp * 10) / 10,
    torque: Math.round(torque * 10) / 10,
    peakRpm,
    weight: Math.round(weight),
    reliability: Math.round(reliability),
    economy: Math.round(economy * 10) / 10,
    emissions: Math.round(emissions),
    noise: Math.round(noise),
    smoothness: Math.round(smoothness),
    unitCost,
    devCost,
    devMonths,
    character,
  }
}

function calcElectric(e: Omit<EngineDesign, 'stats'>, ctx: EngineContext): EngineStats {
  const motor = findOpt(MOTOR_TYPES, e.motorType)
  const chem = BATTERY_SPECS[e.chemistry] ?? BATTERY_SPECS.liion1
  const powerMult = 1 + (motor.mods?.power ?? 0)
  const kw = e.motorKw * powerMult
  const hp = kw * 1.341
  const torque = kw * 3.1
  const batteryKg = (e.batteryKwh * 1000) / chem.whPerKg
  const weight = e.motorKw * 0.42 + 10 + batteryKg + motor.weight
  const whPerKm = 42 + e.motorKw * 0.32 + batteryKg * 0.1
  const engineerBonus = Math.min(8, ctx.engineers * 0.3 * ctx.engineerSkill)
  const reliability = clamp(chem.reliability + engineerBonus + (ctx.philosophy === 'reliability' ? 6 : 0) - (e.motorKw > 120 ? 6 : 0), 30, 97)
  const unitCost = Math.round(e.motorKw * 26 + e.batteryKwh * chem.costPerKwh + 450 + motor.cost)
  const devCost = Math.round(120000 + e.motorKw * 1500 + e.batteryKwh * 6000 + motor.cost * 40)
  const devMonths = Math.max(3, Math.round((5 + e.batteryKwh * 0.15) / (1 + ctx.engineers * 0.04 * ctx.engineerSkill)))
  return {
    displacement: 0,
    hp: Math.round(hp * 10) / 10,
    torque: Math.round(torque),
    peakRpm: 9000,
    weight: Math.round(weight),
    reliability: Math.round(reliability),
    economy: Math.round(whPerKm),
    emissions: 0,
    noise: 30,
    smoothness: 95,
    unitCost,
    devCost,
    devMonths,
    character: e.motorKw > 100 ? 'Silent rocket' : e.batteryKwh > 15 ? 'Long-range cruiser' : 'Urban electric',
  }
}

export function evRangeKm(e: EngineDesign) {
  if (e.type !== 'electric') return 0
  return Math.round((e.batteryKwh * 1000) / e.stats.economy)
}

/** Dyno curve points for charts (rpm, hp, torque). */
export function dynoCurve(e: EngineDesign) {
  const pts: { rpm: number; hp: number; torque: number }[] = []
  if (e.type === 'electric') {
    for (let i = 0; i <= 10; i++) {
      const rpm = i * 900
      const t = i === 0 ? e.stats.torque : Math.min(e.stats.torque, (e.stats.hp * 7121) / Math.max(rpm, 1))
      pts.push({ rpm, torque: Math.round(t), hp: Math.round((t * rpm) / 7121) })
    }
    return pts
  }
  const peak = e.stats.peakRpm
  const redline = Math.round(peak * 1.12)
  for (let i = 0; i <= 12; i++) {
    const rpm = Math.round(1000 + ((redline - 1000) * i) / 12)
    const x = rpm / peak
    const torqueShape = Math.exp(-Math.pow((x - 0.72) / 0.42, 2))
    const torque = e.stats.torque * (0.55 + 0.45 * torqueShape)
    const hp = (torque * rpm) / 7121
    pts.push({ rpm, torque: Math.round(torque), hp: Math.round(hp) })
  }
  return pts
}
