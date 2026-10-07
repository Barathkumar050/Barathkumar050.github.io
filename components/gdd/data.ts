import type { PartOption } from '@/lib/game/data/parts'
import { TECHS, type TechDef } from '@/lib/game/data/tech'
import type { BikeDesign, EngineDesign } from '@/lib/game/types'
import { calcEngineStats } from '@/lib/game/sim/engine'
import { calcBikeStats, fairPrice } from '@/lib/game/sim/bike'
import { SALARIES, DEALER_UPKEEP } from '@/lib/game/sim/tick'

/** TECHS contains one duplicated id; the game resolves it through TECH_MAP, so the document does too. */
export const UNIQUE_TECHS: TechDef[] = Array.from(new Map(TECHS.map((t) => [t.id, t])).values())

export function techName(id?: string) {
  if (!id) return null
  return UNIQUE_TECHS.find((t) => t.id === id)?.name ?? id
}

export const imageIn = (folder: string, fallback?: Record<string, string>) => (p: PartOption) => `/parts/${folder}/${fallback?.[p.id] ?? p.id}.webp`
export const sameImage = (path: string) => () => path
export const noImage = () => null

const CTX = { unlockedTech: [] as string[], philosophy: 'reliability' as const, engineers: 3, engineerSkill: 1, designers: 1, designerSkill: 1, rndLevel: 1 }

/** The reference 1960 starter: a 250cc air-cooled pushrod single in a cradle frame. Computed with the live calculators. */
export function referenceBuild() {
  const engineBase: Omit<EngineDesign, 'stats'> = {
    id: 'ref-engine',
    name: 'Workshop 250',
    type: 'ice',
    layout: 'single',
    cylinders: 1,
    bore: 70,
    stroke: 64,
    compression: 8.5,
    valves: 2,
    cam: 'ohv',
    cooling: 'air',
    fuel: 'carb',
    ignition: 'points',
    material: 'iron',
    tune: 'balanced',
    motorKw: 0,
    batteryKwh: 0,
    chemistry: 'lead',
    motorType: 'hub',
    createdYear: 1960,
    status: 'ready',
    devMonthsLeft: 0,
  }
  const engine: EngineDesign = { ...engineBase, stats: calcEngineStats(engineBase, CTX) }
  const bikeBase: Omit<BikeDesign, 'stats'> = {
    id: 'ref-bike',
    name: 'Clubman 250',
    category: 'cafe',
    engineId: engine.id,
    frame: 'cradle',
    frameMaterial: 'steel',
    fork: 'telescopic',
    shock: 'dual',
    frontBrake: 'drum',
    rearDisc: false,
    abs: 'none',
    wheels: 'spoke',
    tires: 'touring',
    fairing: 'none',
    exhaust: 'twin',
    gearbox: '4',
    electronics: [],
    quality: 2,
    paint: '#1f5a3a',
    accent: '#e9ecef',
    finish: 'gloss',
    status: 'ready',
    devMonthsLeft: 0,
    generation: 1,
    launchedYear: 1960,
    price: 0,
    unitsSold: 0,
    revenue: 0,
    inventory: 0,
    review: null,
    lastMonthSales: 0,
    recallCount: 0,
  }
  const bike: BikeDesign = { ...bikeBase, stats: calcBikeStats(bikeBase, engine, CTX) }
  const fair = fairPrice(bike.category, bike.stats.overall, 1960)
  return { engine, bike, fair }
}

/** Month-one fixed costs for a fresh company on Normal. */
export function startingBurn() {
  const salaries = 3 * SALARIES.engineer + 1 * SALARIES.designer + 1 * SALARIES.marketer + 15 * SALARIES.worker
  const upkeep = 6000 + 1 * 4000 + 1 * DEALER_UPKEEP
  return { salaries, upkeep, total: salaries + upkeep }
}
