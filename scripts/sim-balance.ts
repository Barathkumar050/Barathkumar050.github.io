import { createNewGame, tickMonth, uid, formatMoney } from '../lib/game/sim/tick'
import { calcEngineStats } from '../lib/game/sim/engine'
import { calcBikeStats, fairPrice } from '../lib/game/sim/bike'
import type { BikeDesign, EngineDesign } from '../lib/game/types'

let g = createNewGame({ slot: 9, name: 'Sim Co', country: 'Italy', philosophy: 'reliability', logoShape: 0, logoColor: '#fff', difficulty: 'normal' })
const ctx = { unlockedTech: g.unlockedTech, philosophy: g.company.philosophy, engineers: g.staff.engineers, engineerSkill: 1 }
const eBase = { id: uid(), name: 'E1', type: 'ice' as const, layout: 'single' as const, cylinders: 1, bore: 72, stroke: 62, compression: 8.5, valves: 2 as const, cam: 'ohv' as const, cooling: 'air' as const, fuel: 'carb' as const, ignition: 'points' as const, material: 'iron' as const, tune: 'balanced' as const, motorKw: 0, batteryKwh: 0, chemistry: 'lead' as const, motorType: 'hub' as const, createdYear: 1960, status: 'developing' as const, devMonthsLeft: 0 }
const eStats = calcEngineStats(eBase, ctx)
const engine: EngineDesign = { ...eBase, stats: eStats, devMonthsLeft: eStats.devMonths }
g.engines.push(engine)
g.cash -= eStats.devCost
console.log('engine', eStats.hp, 'hp dev', eStats.devCost, eStats.devMonths, 'mo unit', eStats.unitCost)

const bBase = { id: uid(), name: 'B1', category: 'cafe' as const, engineId: engine.id, frame: 'cradle' as const, frameMaterial: 'steel' as const, fork: 'telescopic' as const, shock: 'dual' as const, frontBrake: 'drum' as const, rearDisc: false, abs: 'none' as const, wheels: 'spoke' as const, tires: 'commuter' as const, fairing: 'none' as const, exhaust: 'stock' as const, gearbox: '4' as const, electronics: [], quality: 2, paint: '#c00', accent: '#fff', finish: 'gloss' as const, status: 'developing' as const, devMonthsLeft: 0, generation: 1, launchedYear: 1960, price: 0, unitsSold: 0, revenue: 0, inventory: 0, review: null, lastMonthSales: 0, recallCount: 0 }
const bStats = calcBikeStats(bBase, engine, { ...ctx, designers: 1, designerSkill: 1 })
const fair = fairPrice('cafe', bStats.overall, 1960)
const bike: BikeDesign = { ...bBase, stats: bStats, devMonthsLeft: bStats.devMonths, price: fair }
console.log('bike overall', bStats.overall.toFixed(1), 'unit', bStats.unitCost, 'fair', fair, 'dev', bStats.devCost, bStats.devMonths, 'mo')

let started = false
for (let m = 0; m < 60; m++) {
  if (!started && g.engines[0].status === 'ready' && !g.bikes.length) {
    g.cash -= bStats.devCost
    g.bikes.push(structuredClone(bike))
  }
  const b = g.bikes[0]
  if (b && b.status === 'ready') {
    b.status = 'production'
    g.factory.lines[0].bikeId = b.id
    started = true
  }
  if (g.activeEvent) {
    g.activeEvent = null
  }
  g = tickMonth(g)
  const h = g.history[g.history.length - 1]
  if (m % 3 === 0 || m < 12)
    console.log(`${g.year}-${String(g.month).padStart(2, '0')} cash ${formatMoney(g.cash).padStart(9)} rev ${formatMoney(h.revenue).padStart(8)} profit ${formatMoney(h.profit).padStart(8)} units ${h.unitsSold} stock ${g.bikes[0]?.inventory ?? 0} rep ${g.reputation.toFixed(1)} share ${(h.marketShare * 100).toFixed(2)}% review ${g.bikes[0]?.review?.overall ?? '-'}`)
}
