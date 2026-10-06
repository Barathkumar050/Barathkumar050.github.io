import type { BikeCategory, BikeDesign, BikeStats, CustomerGroup, EngineDesign, Philosophy } from '../types'
import { CATEGORY_MAP } from '../data/world'
import {
  ABS_OPTIONS,
  ELECTRONICS,
  EXHAUSTS,
  FAIRINGS,
  FORKS,
  FRAMES,
  FRAME_MATERIALS,
  FRONT_BRAKES,
  GEARBOXES,
  QUALITY_TIERS,
  SHOCKS,
  TIRES,
  WHEELS,
  findOpt,
} from '../data/parts'
import { clamp, evRangeKm } from './engine'

export interface BikeContext {
  unlockedTech: string[]
  philosophy: Philosophy
  engineers: number
  engineerSkill: number
  designers: number
  designerSkill: number
  rndLevel?: number
}

const CATEGORY_BASE: Record<BikeCategory, { weight: number; cost: number; handling: number; comfort: number; style: number }> = {
  scooter: { weight: -22, cost: 250, handling: -5, comfort: 6, style: -4 },
  cafe: { weight: -6, cost: 420, handling: 4, comfort: -8, style: 8 },
  cruiser: { weight: 38, cost: 700, handling: -14, comfort: 10, style: 6 },
  offroad: { weight: -18, cost: 380, handling: 6, comfort: -4, style: -2 },
  naked: { weight: 0, cost: 520, handling: 4, comfort: 2, style: 2 },
  touring: { weight: 55, cost: 1600, handling: -12, comfort: 20, style: 0 },
  sport: { weight: -4, cost: 900, handling: 10, comfort: -16, style: 6 },
  adventure: { weight: 28, cost: 1300, handling: -2, comfort: 12, style: 2 },
  electric: { weight: 0, cost: 800, handling: 0, comfort: 4, style: 4 },
}

export function performanceScore(topSpeed: number, accel: number) {
  return clamp((topSpeed - 40) * 0.32 + (20 - accel) * 2.0, 0, 100)
}

export function economyScore(bike: Pick<BikeStats, 'economy' | 'range'>, isEv: boolean) {
  if (isEv) return clamp(bike.range / 4, 0, 100)
  return clamp((bike.economy - 10) * 2.2, 0, 100)
}

export function calcBikeStats(b: Omit<BikeDesign, 'stats'>, engine: EngineDesign, ctx: BikeContext): BikeStats {
  const cat = CATEGORY_MAP[b.category]
  const base = CATEGORY_BASE[b.category]
  const frame = findOpt(FRAMES, b.frame)
  const frameMat = findOpt(FRAME_MATERIALS, b.frameMaterial)
  const fork = findOpt(FORKS, b.fork)
  const shock = findOpt(SHOCKS, b.shock)
  const fb = findOpt(FRONT_BRAKES, b.frontBrake)
  const abs = findOpt(ABS_OPTIONS, b.abs)
  const wheels = findOpt(WHEELS, b.wheels)
  const tires = findOpt(TIRES, b.tires)
  const fairing = findOpt(FAIRINGS, b.fairing)
  const exhaust = findOpt(EXHAUSTS, b.exhaust ?? 'stock')
  const gearbox = findOpt(GEARBOXES, b.gearbox)
  const elec = b.electronics.map((id) => findOpt(ELECTRONICS, id))
  const quality = QUALITY_TIERS[clamp(b.quality, 1, 5) - 1]
  const parts = [frame, frameMat, fork, shock, fb, abs, wheels, tires, fairing, exhaust, gearbox, ...elec]
  const sum = (key: string) => parts.reduce((a, p) => a + ((p.mods as Record<string, number> | undefined)?.[key] ?? 0), 0)
  const isEv = engine.type === 'electric'

  const weight = Math.round(
    engine.stats.weight + 62 + base.weight + parts.reduce((a, p) => a + p.weight, 0) + (b.quality >= 4 ? 4 : 0),
  )

  const hp = engine.stats.hp * (1 + (gearbox.mods?.power ?? 0) + (isEv ? 0 : exhaust.mods?.power ?? 0))
  const pw = hp / (weight + 80)
  const tireAccel = b.tires === 'track' ? 0.93 : b.tires === 'sport' ? 0.96 : b.tires === 'commuter' ? 1.05 : 1
  const accel = clamp((2.1 / Math.pow(pw, 0.85)) * tireAccel * (isEv ? 0.9 : 1), 2.4, 30)

  let drag = fairing.mods?.drag ?? 0.62
  if (ctx.unlockedTech.includes('wind_tunnel') && b.fairing !== 'none') drag *= 0.94
  if (b.category === 'cruiser') drag += 0.08
  if (b.category === 'adventure' || b.category === 'offroad') drag += 0.05
  const area = b.category === 'scooter' ? 0.65 : 0.75
  const watts = hp * 745.7 * 0.9
  let topSpeed = Math.pow(watts / (0.5 * 1.2 * drag * area), 1 / 3) * 3.6
  if (b.gearbox === 'cvt') topSpeed = Math.min(topSpeed, 140)
  if (isEv) topSpeed = Math.min(topSpeed, 110 + engine.motorKw * 1.1)
  topSpeed = clamp(topSpeed, 50, 340)

  const braking = clamp(sum('braking') - (weight - 180) * 0.08 + (b.rearDisc ? 4 : 0), 5, 100)

  const stiffness = frame.mods?.stiffness ?? 50
  const handling = clamp(
    34 + stiffness * 0.25 + sum('handling') + base.handling - (weight - 170) * 0.15 + (engine.layout === 'boxer' ? 3 : 0) + (isEv ? -2 : 0),
    5,
    100,
  )

  const comfort = clamp(
    38 + sum('comfort') + base.comfort + engine.stats.smoothness * 0.18 + quality.comfort + (engine.type === 'electric' ? 6 : 0),
    5,
    100,
  )

  const qcTech = ctx.unlockedTech.includes('quality_circles') ? 3 : 0
  const philoRel = ctx.philosophy === 'reliability' ? 5 : 0
  const reliability = clamp(engine.stats.reliability * 0.55 + 20 + sum('reliability') + quality.reliability + qcTech + philoRel, 15, 98)

  const safety = clamp(18 + braking * 0.32 + sum('safety') + (b.fairing === 'touring' ? 4 : 0) + (b.category === 'scooter' ? 6 : 0), 5, 100)

  const econMods = sum('economy')
  const weightFactor = 1 - (weight - 180) * 0.0012
  const economy = isEv ? engine.stats.economy : Math.round(engine.stats.economy * (1 + econMods) * weightFactor * 10) / 10
  const range = isEv ? Math.round(evRangeKm(engine) * weightFactor) : Math.round(economy * 16)

  const engineTech = (engine.fuel === 'efi' ? 8 : engine.fuel === 'efi2' ? 14 : 0) + (engine.cam === 'vvt' ? 6 : 0) + (isEv ? 24 : 0) + (engine.cooling === 'liquid' ? 3 : 0)
  const tech = clamp(sum('tech') + engineTech + (ctx.philosophy === 'innovation' ? 6 : 0), 0, 100)

  const designerBonus = Math.min(14, ctx.designers * 1.2 * ctx.designerSkill)
  let styleFit = 0
  if (b.category === 'cafe' || b.category === 'cruiser') styleFit += b.wheels === 'spoke' ? 6 : b.wheels === 'steel' ? -4 : 0
  if (b.category === 'sport') styleFit += b.fairing === 'full' || b.fairing === 'winglets' ? 8 : -10
  if (b.category === 'touring') styleFit += b.fairing === 'touring' ? 8 : -8
  if (b.category === 'naked') styleFit += b.fairing === 'none' ? 4 : -4
  if (b.category === 'offroad' || b.category === 'adventure') styleFit += b.tires === 'offroad' ? 4 : -3
  const finishBonus = b.finish === 'chrome' ? 5 : b.finish === 'metallic' ? 3 : b.finish === 'satin' ? 3 : b.finish === 'matte' ? 2 : 0
  const style = clamp(46 + sum('style') + base.style + quality.style + designerBonus + styleFit + finishBonus + (engine.layout === 'v' ? 3 : 0) + (engine.layout === 'inline3' ? 2 : 0), 5, 100)

  const partCost = parts.reduce((a, p) => a + p.cost, 0)
  const leanMult = ctx.unlockedTech.includes('lean') ? 0.9 : 1
  const philoCost = ctx.philosophy === 'affordable' ? 0.94 : ctx.philosophy === 'luxury' ? 1.05 : 1
  const unitCost = Math.round((engine.stats.unitCost + 420 + base.cost + partCost + cat.typicalPrice * 0.2) * quality.costMult * leanMult * philoCost)
  const complexity = parts.filter((p) => p.tech).length
  const devCost = Math.round(40000 + unitCost * 15 + complexity * 12000 + (b.quality - 2) * 20000)
  const rndSpeed = 1 + ((ctx.rndLevel ?? 1) - 1) * 0.12
  const devMonths = Math.max(2, Math.round((4 + complexity * 0.35) / ((1 + ctx.engineers * 0.03 * ctx.engineerSkill + ctx.designers * 0.02) * rndSpeed)))

  const perf = performanceScore(topSpeed, accel)
  const econ = economyScore({ economy, range }, isEv)
  const stats = { performance: perf, handling, comfort, reliability, economy: econ, style, tech, safety }
  const w = cat.weights
  const wsum = Object.values(w).reduce((a, v) => a + v, 0)
  const overall = clamp(
    (Object.keys(w) as (keyof typeof w)[]).reduce((a, k) => a + w[k] * stats[k], 0) / wsum,
    0,
    100,
  )

  const appeal = appealByGroup(stats)
  if (ctx.philosophy === 'adventure') appeal.adventurer *= 1.12
  if (ctx.philosophy === 'affordable') appeal.commuter *= 1.1

  return {
    weight,
    hp: Math.round(hp * 10) / 10,
    torque: engine.stats.torque,
    accel: Math.round(accel * 10) / 10,
    topSpeed: Math.round(topSpeed),
    braking: Math.round(braking),
    handling: Math.round(handling),
    comfort: Math.round(comfort),
    reliability: Math.round(reliability),
    safety: Math.round(safety),
    economy,
    range,
    tech: Math.round(tech),
    style: Math.round(style),
    unitCost,
    devCost,
    devMonths,
    appeal,
    overall: Math.round(overall * 10) / 10,
  }
}

const GROUP_WEIGHTS: Record<CustomerGroup, Record<string, number>> = {
  commuter: { performance: 0.3, handling: 0.6, comfort: 1.0, reliability: 1.5, economy: 1.7, style: 0.7, tech: 0.4, safety: 0.8 },
  enthusiast: { performance: 1.8, handling: 1.6, comfort: 0.3, reliability: 0.7, economy: 0.3, style: 1.3, tech: 1.0, safety: 0.5 },
  tourer: { performance: 0.7, handling: 0.6, comfort: 1.8, reliability: 1.3, economy: 0.8, style: 0.7, tech: 1.2, safety: 1.2 },
  cruiser: { performance: 0.7, handling: 0.3, comfort: 1.3, reliability: 1.1, economy: 0.5, style: 1.7, tech: 0.4, safety: 0.6 },
  adventurer: { performance: 0.9, handling: 1.1, comfort: 1.2, reliability: 1.5, economy: 0.9, style: 0.8, tech: 1.0, safety: 1.0 },
  eco: { performance: 0.9, handling: 0.8, comfort: 0.9, reliability: 1.0, economy: 1.9, style: 1.0, tech: 1.5, safety: 1.0 },
}

function appealByGroup(stats: Record<string, number>): Record<CustomerGroup, number> {
  const out = {} as Record<CustomerGroup, number>
  for (const g of Object.keys(GROUP_WEIGHTS) as CustomerGroup[]) {
    const w = GROUP_WEIGHTS[g]
    const wsum = Object.values(w).reduce((a, v) => a + v, 0)
    out[g] = Math.round(Object.keys(w).reduce((a, k) => a + w[k] * stats[k], 0) / wsum)
  }
  return out
}

/** The price the market thinks a bike of this score in this category is worth. */
export function fairPrice(category: BikeCategory, overall: number, year: number) {
  const cat = CATEGORY_MAP[category]
  const eraScale = 1 + Math.max(0, year - 1960) * 0.004
  return Math.round(cat.typicalPrice * (0.35 + 1.3 * (overall / 100)) * eraScale)
}

export function defaultBikeName(category: BikeCategory, displacement: number, gen: number) {
  const prefixes: Record<BikeCategory, string[]> = {
    scooter: ['Vespo', 'City', 'Zip', 'Metro'],
    cafe: ['Clubman', 'Continental', 'Thruxley', 'Ace'],
    cruiser: ['Lowrider', 'Boulevard', 'Nomad', 'Marauder'],
    offroad: ['Trail', 'Enduro', 'Terra', 'Ridge'],
    naked: ['Street', 'Brute', 'Monster', 'Falcon'],
    touring: ['Grand', 'Voyager', 'Odyssey', 'Meridian'],
    sport: ['Razor', 'Apex', 'Viper', 'Strike'],
    adventure: ['Atlas', 'Expedition', 'Tenere', 'Horizon'],
    electric: ['Volt', 'Ion', 'Pulse', 'Arc'],
  }
  const p = prefixes[category][Math.floor(Math.random() * prefixes[category].length)]
  const num = displacement > 0 ? Math.round(displacement / 50) * 50 : Math.floor(Math.random() * 9 + 1) * 100
  return `${p} ${num}${gen > 1 ? ` Gen ${gen}` : ''}`
}
