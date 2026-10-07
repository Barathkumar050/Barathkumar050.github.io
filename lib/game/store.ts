'use client'

import { create } from 'zustand'
import type { BikeDesign, Difficulty, EngineDesign, GameState, OfficeKind, Philosophy, RegionId } from './types'
import { OFFICE_MAX_LEVEL, OFFICE_META, officeTier, officesOf } from './data/offices'
import {
  applyEventChoice,
  createNewGame,
  lineCapacity,
  pushNews,
  SAVE_VERSION,
  tickMonth,
  uid,
  LINE_BASE_CAPACITY,
  dealersOf,
  dealerCost,
} from './sim/tick'
import { TECH_MAP } from './data/tech'
import { COMPANY_LEVELS, REGIONS } from './data/world'
import { RACE_SERIES } from './data/achievements'
import { calcEngineStats, clamp } from './sim/engine'
import { calcBikeStats, fairPrice } from './sim/bike'
import { AD_BONUS_GOLD, SHOP_ITEMS, STARTING_GOLD, type EnginePreset } from './data/shop'

export type Screen =
  | 'home'
  | 'hq'
  | 'rating'
  | 'reviews'
  | 'design'
  | 'research'
  | 'factory'
  | 'market'
  | 'finance'
  | 'company'
  | 'racing'
  | 'news'
  | 'achievements'
  | 'settings'
  | 'shop'

export type Speed = 0 | 1 | 2 | 3

export interface SaveMeta {
  slot: number
  name: string
  year: number
  month: number
  cash: number
  level: number
  savedAt: number
}

export interface Settings {
  sound: boolean
  music: boolean
  haptics: boolean
  reducedMotion: boolean
}

const SETTINGS_KEY = 'bct:settings'
const slotKey = (slot: number) => `bct:save:${slot}`
const metaKey = 'bct:meta'

function readJSON<T>(key: string): T | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function writeJSON(key: string, value: unknown) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.error('[bct] save failed', err)
  }
}

/** Fills in fields added after a save was written so older saves keep working. */
function migrateSave(game: GameState): GameState {
  if (!game.offices) game.offices = { rnd: 1, manufacturing: 1 }
  for (const b of game.bikes) if (!b.exhaust) b.exhaust = 'stock'
  if (!game.shop) game.shop = { gold: STARTING_GOLD, owned: [], adsFree: false, lastBonusMonth: 0 }
  return game
}

export function shopOf(game: GameState) {
  return game.shop ?? { gold: STARTING_GOLD, owned: [], adsFree: false, lastBonusMonth: 0 }
}

export function listSaves(): SaveMeta[] {
  return readJSON<SaveMeta[]>(metaKey) ?? []
}

export function loadSettings(): Settings {
  return readJSON<Settings>(SETTINGS_KEY) ?? { sound: true, music: true, haptics: true, reducedMotion: false }
}

function persist(game: GameState) {
  writeJSON(slotKey(game.slot), game)
  const metas = listSaves().filter((m) => m.slot !== game.slot)
  metas.push({
    slot: game.slot,
    name: game.company.name,
    year: game.year,
    month: game.month,
    cash: game.cash,
    level: game.company.level,
    savedAt: Date.now(),
  })
  metas.sort((a, b) => a.slot - b.slot)
  writeJSON(metaKey, metas)
}

interface Store {
  game: GameState | null
  screen: Screen
  speed: Speed
  settings: Settings
  toast: string | null
  designTarget: { kind: 'engine' | 'bike'; id?: string; mode?: 'facelift' | 'trim' } | null

  setScreen: (s: Screen) => void
  setSpeed: (s: Speed) => void
  setSettings: (p: Partial<Settings>) => void
  showToast: (t: string | null) => void
  setDesignTarget: (t: Store['designTarget']) => void

  newGame: (opts: { slot: number; name: string; country: string; philosophy: Philosophy; logoShape: number; logoColor: string; logoSecondary?: string; difficulty: Difficulty }) => void
  loadGame: (slot: number) => boolean
  deleteSave: (slot: number) => void
  saveNow: () => void
  quitToMenu: () => void

  tick: () => void
  startResearch: (techId: string) => string | null
  cancelResearch: () => void
  addEngine: (e: EngineDesign) => string | null
  addBike: (b: BikeDesign) => string | null
  setBikePrice: (id: string, price: number) => void
  startProduction: (id: string) => string | null
  stopProduction: (id: string) => void
  retireBike: (id: string) => void
  assignLine: (lineId: string, bikeId: string | null) => void
  addLine: () => string | null
  upgradeAutomation: (lineId: string) => string | null
  upgradeQC: () => string | null
  upgradeOffice: (kind: OfficeKind) => string | null
  setWorkers: (n: number) => void
  setStaff: (kind: 'engineers' | 'designers' | 'marketers', n: number) => void
  startCampaign: (region: RegionId, monthlyBudget: number, months: number) => string | null
  openDealer: (region: RegionId) => string | null
  stopCampaign: (region: RegionId) => void
  takeLoan: (amount: number) => string | null
  repayLoan: (amount: number) => void
  enterRace: (seriesId: string, bikeId: string) => string | null
  withdrawRace: (seriesId: string) => void
  resolveEvent: (effectId: string) => void
  advanceTutorial: () => void
  dismissTutorial: () => void
  buyShopItem: (id: string) => string | null
  claimAdBonus: () => string | null
}

function update(set: (fn: (s: Store) => Partial<Store>) => void, mutate: (g: GameState) => string | null | void): string | null {
  let result: string | null = null
  set((state) => {
    if (!state.game) return {}
    const g = structuredClone(state.game)
    const r = mutate(g)
    if (typeof r === 'string') {
      result = r
      return {}
    }
    persist(g)
    return { game: g }
  })
  return result
}

export const useGame = create<Store>((set, get) => ({
  game: null,
  screen: 'home',
  speed: 0,
  settings: typeof window !== 'undefined' ? loadSettings() : { sound: true, music: true, haptics: true, reducedMotion: false },
  toast: null,
  designTarget: null,

  setScreen: (screen) => set({ screen }),
  setSpeed: (speed) => set({ speed }),
  setSettings: (p) => {
    const settings = { ...get().settings, ...p }
    writeJSON(SETTINGS_KEY, settings)
    set({ settings })
  },
  showToast: (toast) => set({ toast }),
  setDesignTarget: (designTarget) => set({ designTarget }),

  newGame: (opts) => {
    const game = createNewGame(opts)
    persist(game)
    set({ game, screen: 'home', speed: 0 })
  },
  loadGame: (slot) => {
    const game = readJSON<GameState>(slotKey(slot))
    if (!game || game.version !== SAVE_VERSION) return false
    set({ game: migrateSave(game), screen: 'home', speed: 0 })
    return true
  },
  deleteSave: (slot) => {
    if (typeof window === 'undefined') return
    window.localStorage.removeItem(slotKey(slot))
    writeJSON(metaKey, listSaves().filter((m) => m.slot !== slot))
  },
  saveNow: () => {
    const g = get().game
    if (g) persist(g)
  },
  quitToMenu: () => {
    const g = get().game
    if (g) persist(g)
    set({ game: null, speed: 0, screen: 'home' })
  },

  tick: () => {
    const g = get().game
    if (!g || g.activeEvent) return
    const next = tickMonth(g)
    persist(next)
    set({ game: next, speed: next.activeEvent ? 0 : get().speed })
  },

  startResearch: (techId) =>
    update(set, (g) => {
      const t = TECH_MAP[techId]
      if (!t) return 'Unknown technology'
      if (g.researchQueue) return 'Another project is already in progress'
      if (g.unlockedTech.includes(techId)) return 'Already researched'
      if (g.year < t.year) return `Not feasible before ${t.year}`
      if (t.prereqs.some((p) => !g.unlockedTech.includes(p))) return 'Prerequisites missing'
      if (g.researchPoints < t.rp) return `Need ${t.rp} research points`
      if (g.cash < t.cost) return 'Not enough cash'
      g.researchPoints -= t.rp
      g.cash -= t.cost
      g.researchQueue = { techId, monthsLeft: t.months, totalMonths: t.months }
      pushNews(g, `Research started: ${t.name}.`, 'info')
      if (g.tutorialStep === 1) g.tutorialStep = 2
    }),
  cancelResearch: () =>
    update(set, (g) => {
      if (!g.researchQueue) return
      const t = TECH_MAP[g.researchQueue.techId]
      g.researchPoints += Math.round(t.rp * 0.5)
      g.researchQueue = null
    }),

  addEngine: (e) =>
    update(set, (g) => {
      if (g.cash < e.stats.devCost) return 'Not enough cash for development'
      g.cash -= e.stats.devCost
      g.engines.push(e)
      g.lifetime.enginesCreated++
      pushNews(g, `Engine programme "${e.name}" started. Development ${e.stats.devMonths} months.`, 'info')
      if (g.tutorialStep === 2) g.tutorialStep = 3
    }),
  addBike: (b) =>
    update(set, (g) => {
      const lvl = COMPANY_LEVELS[g.company.level - 1]
      const active = g.bikes.filter((x) => x.status !== 'retired').length
      if (active >= lvl.slots) return `Model limit reached (${lvl.slots}). Retire a model or grow the company.`
      if (g.cash < b.stats.devCost) return 'Not enough cash for development'
      g.cash -= b.stats.devCost
      g.bikes.push(b)
      g.lifetime.modelsCreated++
      pushNews(g, `${b.name} enters development. Prototype expected in ${b.stats.devMonths} months.`, 'info')
      if (g.tutorialStep === 3) g.tutorialStep = 4
    }),
  setBikePrice: (id, price) =>
    update(set, (g) => {
      const b = g.bikes.find((x) => x.id === id)
      if (b) b.price = Math.max(100, Math.round(price))
    }),
  startProduction: (id) =>
    update(set, (g) => {
      const b = g.bikes.find((x) => x.id === id)
      if (!b) return 'Model not found'
      if (b.status !== 'ready') return 'Model is not ready'
      const free = g.factory.lines.find((l) => !l.bikeId)
      if (!free) return 'No free production line. Build one in the Factory.'
      free.bikeId = id
      b.status = 'production'
      pushNews(g, `${b.name} goes into production at ${formatPrice(b.price)}.`, 'good')
      if (g.tutorialStep === 4) g.tutorialStep = 5
    }),
  stopProduction: (id) =>
    update(set, (g) => {
      const b = g.bikes.find((x) => x.id === id)
      if (!b) return
      for (const l of g.factory.lines) if (l.bikeId === id) l.bikeId = null
      b.status = 'ready'
    }),
  retireBike: (id) =>
    update(set, (g) => {
      const b = g.bikes.find((x) => x.id === id)
      if (!b) return
      for (const l of g.factory.lines) if (l.bikeId === id) l.bikeId = null
      b.status = 'retired'
      pushNews(g, `${b.name} has been retired after ${b.unitsSold.toLocaleString()} units.`, 'info')
    }),
  assignLine: (lineId, bikeId) =>
    update(set, (g) => {
      const line = g.factory.lines.find((l) => l.id === lineId)
      if (!line) return
      if (bikeId) {
        const b = g.bikes.find((x) => x.id === bikeId)
        if (!b || (b.status !== 'ready' && b.status !== 'production')) return
        b.status = 'production'
      } else if (line.bikeId) {
        const prev = line.bikeId
        const stillOnOtherLine = g.factory.lines.some((l) => l.id !== lineId && l.bikeId === prev)
        if (!stillOnOtherLine) {
          const b = g.bikes.find((x) => x.id === prev)
          if (b) b.status = 'ready'
        }
      }
      line.bikeId = bikeId
    }),
  addLine: () =>
    update(set, (g) => {
      const lvl = COMPANY_LEVELS[g.company.level - 1]
      if (g.factory.lines.length >= lvl.lines) return `Line limit for your company level (${lvl.lines}).`
      const cost = 150000 * (1 + g.factory.lines.length * 0.5)
      if (g.cash < cost) return `Need ${formatPrice(cost)}`
      g.cash -= cost
      g.factory.lines.push({ id: uid(), bikeId: null, automation: 0, baseCapacity: LINE_BASE_CAPACITY })
      g.factory.workers += 15
      pushNews(g, `New production line commissioned. Capacity now ${g.factory.lines.reduce((a, l) => a + lineCapacity(g, l.automation), 0)} units/month.`, 'good')
    }),
  upgradeAutomation: (lineId) =>
    update(set, (g) => {
      const line = g.factory.lines.find((l) => l.id === lineId)
      if (!line) return 'Line not found'
      const next = line.automation + 1
      if (next > 3) return 'Fully automated'
      if (next === 1 && !g.unlockedTech.includes('assembly_line')) return 'Requires Moving Assembly Line research'
      if (next === 2 && !g.unlockedTech.includes('robotics')) return 'Requires Robotic Welding research'
      if (next === 3 && !g.unlockedTech.includes('digital_factory')) return 'Requires Digital Factory research'
      const cost = 200000 * next
      if (g.cash < cost) return `Need ${formatPrice(cost)}`
      g.cash -= cost
      line.automation = next
    }),
  upgradeOffice: (kind) =>
    update(set, (g) => {
      const current = officesOf(g)[kind]
      if (current >= OFFICE_MAX_LEVEL) return 'Office is fully upgraded'
      const next = officeTier(kind, current + 1)
      if (g.company.level < next.companyLevel) return `Requires company level ${next.companyLevel} (${COMPANY_LEVELS[next.companyLevel - 1].name})`
      if (g.cash < next.cost) return `Need ${formatPrice(next.cost)}`
      g.cash -= next.cost
      g.offices = { ...officesOf(g), [kind]: current + 1 }
      pushNews(g, `${OFFICE_META[kind].title} upgraded to ${next.name}.`, 'good')
    }),
  upgradeQC: () =>
    update(set, (g) => {
      if (g.factory.qualityControl >= 3) return 'Quality control is maxed'
      const cost = 100000 * (g.factory.qualityControl + 1)
      if (g.cash < cost) return `Need ${formatPrice(cost)}`
      g.cash -= cost
      g.factory.qualityControl++
    }),
  setWorkers: (n) =>
    update(set, (g) => {
      g.factory.workers = clamp(Math.round(n), 0, 2000)
    }),
  setStaff: (kind, n) =>
    update(set, (g) => {
      g.staff[kind] = clamp(Math.round(n), 0, 500)
    }),
  startCampaign: (region, monthlyBudget, months) =>
    update(set, (g) => {
      if (g.cash < monthlyBudget) return 'Not enough cash for the first month'
      g.campaigns = g.campaigns.filter((c) => c.region !== region)
      g.campaigns.push({ region, monthlyBudget, monthsLeft: months })
    }),
  stopCampaign: (region) =>
    update(set, (g) => {
      g.campaigns = g.campaigns.filter((c) => c.region !== region)
    }),
  openDealer: (region) =>
    update(set, (g) => {
      const current = dealersOf(g)
      const maxPerRegion = 2 + g.company.level * 2
      if (current[region] >= maxPerRegion) return `Dealer network in this region is at capacity (${maxPerRegion}) for your company level`
      const cost = dealerCost(g, region)
      if (g.cash < cost) return `Opening a dealership here costs ${formatPrice(cost)}`
      g.cash -= cost
      g.dealers = { ...current, [region]: current[region] + 1 }
      pushNews(g, `New dealership opened in ${REGIONS.find((r) => r.id === region)?.name ?? region}. Reach in the region grows.`, 'info')
    }),
  takeLoan: (amount) =>
    update(set, (g) => {
      const max = 500000 + g.company.level * 750000 + g.lifetime.revenue * 0.05
      if (g.loan + amount > max) return `Credit limit is ${formatPrice(max)}`
      g.loan += amount
      g.cash += amount
    }),
  repayLoan: (amount) =>
    update(set, (g) => {
      const pay = Math.min(amount, g.loan, Math.max(0, g.cash))
      g.loan -= pay
      g.cash -= pay
    }),
  enterRace: (seriesId, bikeId) =>
    update(set, (g) => {
      const series = RACE_SERIES.find((r) => r.id === seriesId)
      if (!series) return 'Unknown series'
      if (!g.unlockedTech.includes(series.requiresTech)) return 'Research the required racing technology first'
      if (g.year < series.year) return `Series starts in ${series.year}`
      if (g.races.some((r) => r.seriesId === seriesId)) return 'Already entered this season'
      const bike = g.bikes.find((b) => b.id === bikeId)
      if (!bike || bike.status === 'developing' || bike.status === 'retired') return 'Pick a finished model'
      const engine = g.engines.find((e) => e.id === bike.engineId)
      if (series.evOnly && engine?.type !== 'electric') return 'Electric bikes only'
      if (!series.evOnly && engine?.type === 'electric') return 'Combustion bikes only in this series'
      if (g.cash < series.entryFee) return `Entry fee ${formatPrice(series.entryFee)}`
      g.cash -= series.entryFee
      g.races.push({ seriesId, bikeId, seasonsLeft: 12, points: 0, wins: 0, bestFinish: 0 })
      pushNews(g, `${g.company.name} enters the ${series.name} with the ${bike.name}.`, 'race')
    }),
  withdrawRace: (seriesId) =>
    update(set, (g) => {
      g.races = g.races.filter((r) => r.seriesId !== seriesId)
    }),
  resolveEvent: (effectId) => {
    const g = get().game
    if (!g) return
    const next = applyEventChoice(g, effectId)
    persist(next)
    set({ game: next })
  },
  advanceTutorial: () =>
    update(set, (g) => {
      g.tutorialStep += 1
    }),
  dismissTutorial: () =>
    update(set, (g) => {
      g.tutorialStep = 99
    }),
  buyShopItem: (id) =>
    update(set, (g) => {
      const item = SHOP_ITEMS.find((i) => i.id === id)
      if (!item) return 'Unknown item'
      const shop = shopOf(g)
      if (item.once && shop.owned.includes(id)) return 'Already owned'
      if (item.gold && shop.gold < item.gold) return `Need ${item.gold} gold`
      if (item.gold) shop.gold -= item.gold
      const ctx = { unlockedTech: g.unlockedTech, philosophy: g.company.philosophy, engineers: g.staff.engineers, engineerSkill: g.staff.engineerSkill, designers: g.staff.designers, designerSkill: g.staff.designerSkill }
      const readyEngine = (preset: EnginePreset): EngineDesign => {
        const base = { ...preset, id: uid(), createdYear: g.year, status: 'ready' as const, devMonthsLeft: 0 }
        const stats = calcEngineStats(base, ctx)
        stats.reliability = Math.max(stats.reliability, 80)
        return { ...base, stats }
      }
      const p = item.payload
      switch (p.type) {
        case 'engine': {
          g.engines.push(readyEngine(p.engine))
          g.lifetime.enginesCreated++
          pushNews(g, `${item.name} delivered to the workshop, fully developed.`, 'good')
          break
        }
        case 'bike': {
          const lvl = COMPANY_LEVELS[g.company.level - 1]
          const active = g.bikes.filter((x) => x.status !== 'retired').length
          if (active >= lvl.slots) {
            if (item.gold) shop.gold += item.gold
            return `Model limit reached (${lvl.slots}). Retire a model first.`
          }
          const engine = readyEngine(p.engine)
          g.engines.push(engine)
          const draft: BikeDesign = { ...p.bike, id: uid(), engineId: engine.id, status: 'ready', devMonthsLeft: 0, launchedYear: g.year, price: 0, unitsSold: 0, revenue: 0, inventory: 0, review: null, lastMonthSales: 0, recallCount: 0, stats: null as unknown as BikeDesign['stats'] }
          const stats = calcBikeStats(draft, engine, ctx)
          stats.overall = Math.max(stats.overall, 72)
          stats.reliability = Math.max(stats.reliability, 78)
          draft.stats = stats
          draft.price = fairPrice(p.category, stats.overall, g.year)
          g.bikes.push(draft)
          g.lifetime.modelsCreated++
          g.lifetime.enginesCreated++
          pushNews(g, `${item.name} joins the range as the ${draft.name}. Ready for production.`, 'good')
          break
        }
        case 'tech':
          for (const t of p.techs) if (!g.unlockedTech.includes(t)) g.unlockedTech.push(t)
          pushNews(g, `${item.name}: ${p.techs.length} technologies unlocked instantly.`, 'good')
          break
        case 'cash':
          g.cash += p.amount
          break
        case 'rp':
          g.researchPoints += p.amount
          break
        case 'adsFree':
          shop.adsFree = true
          break
        case 'gold':
          shop.gold += p.amount
          break
      }
      if (item.once) shop.owned.push(id)
      g.shop = shop
    }),
  claimAdBonus: () =>
    update(set, (g) => {
      const shop = shopOf(g)
      const now = g.year * 12 + g.month
      if (shop.lastBonusMonth === now) return 'Bonus already claimed this month. Advance time to earn another.'
      shop.lastBonusMonth = now
      shop.gold += AD_BONUS_GOLD
      g.cash += Math.round(25_000 + g.company.level * 15_000)
      g.shop = shop
    }),
}))

function formatPrice(v: number) {
  if (v >= 1e6) return `$${(v / 1e6).toFixed(2)}M`
  if (v >= 1e4) return `$${Math.round(v / 1e3)}k`
  return `$${Math.round(v).toLocaleString()}`
}
