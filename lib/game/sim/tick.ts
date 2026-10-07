import type {
  BikeCategory,
  BikeDesign,
  Competitor,
  Difficulty,
  GameState,
  MonthRecord,
  NewsItem,
  Philosophy,
  RegionId,
} from '../types'
import { CATEGORIES, CATEGORY_MAP, COMPANY_LEVELS, REGIONS, interpolateCurve } from '../data/world'
import { TECH_MAP } from '../data/tech'
import { competitorBaseScore, competitorCategories, createCompetitors, makeCompetitorBike, seedFor, COMPETITOR_SEEDS } from '../data/competitors'

const COMPETITOR_FIELD_SCALE = 6 / COMPETITOR_SEEDS.length
import { EVENTS } from '../data/events'
import { ACHIEVEMENTS, RACE_SERIES } from '../data/achievements'
import { manufacturingCapacityMult, manufacturingCostMult, manufacturingDefectMult, officeUpkeep, rndResearchMult } from '../data/offices'
import { fairPrice, performanceScore } from './bike'
import { clamp } from './engine'
import { generateReview } from './review'

export const SAVE_VERSION = 1
export const START_YEAR = 1960
export const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const SALARIES = { engineer: 3000, designer: 2600, marketer: 2400, worker: 1500 }
export const LINE_BASE_CAPACITY = 150
export const LOAN_RATE = 0.0075
export const DEALER_MARGIN = 0.12

export const uid = () => Math.random().toString(36).slice(2, 10)

export function dateLabel(s: Pick<GameState, 'year' | 'month'>) {
  return `${MONTH_NAMES[s.month - 1]} ${s.year}`
}

export function createNewGame(opts: {
  slot: number
  name: string
  country: string
  philosophy: Philosophy
  logoShape: number
  logoColor: string
  logoSecondary?: string
  difficulty: Difficulty
}): GameState {
  const cash = opts.difficulty === 'easy' ? 900000 : opts.difficulty === 'hard' ? 400000 : 650000
  const base: GameState = {
    version: SAVE_VERSION,
    slot: opts.slot,
    difficulty: opts.difficulty,
    company: {
      name: opts.name,
      country: opts.country,
      philosophy: opts.philosophy,
      logoShape: opts.logoShape,
      logoColor: opts.logoColor,
      logoSecondary: opts.logoSecondary,
      founded: START_YEAR,
      level: 1,
    },
    year: START_YEAR,
    month: 1,
    cash,
    loan: 0,
    reputation: 12,
    reliabilityRep: 50,
    awareness: { na: 2, eu: 2, asia: 2, india: 2, latam: 2 },
    researchPoints: 60,
    unlockedTech: [],
    researchQueue: null,
    engines: [],
    bikes: [],
    factory: {
      level: 1,
      lines: [{ id: uid(), bikeId: null, automation: 0, baseCapacity: LINE_BASE_CAPACITY }],
      workers: 15,
      qualityControl: 0,
      upkeep: 6000,
    },
    offices: { rnd: 1, manufacturing: 1 },
    staff: { engineers: 3, designers: 1, marketers: 1, engineerSkill: 1, designerSkill: 1, marketerSkill: 1 },
    campaigns: [],
    competitors: createCompetitors(START_YEAR, opts.difficulty, Math.random),
    history: [],
    news: [],
    activeEvent: null,
    races: [],
    modifiers: { demand: 1, evDemand: 1, fuelPrice: 1, cost: 1, reputationBoost: 0, monthsLeft: 0 },
    achievements: [],
    lifetime: {
      unitsSold: 0,
      revenue: 0,
      profit: 0,
      modelsCreated: 0,
      enginesCreated: 0,
      raceWins: 0,
      researchCompleted: 0,
      evUnitsSold: 0,
      awards: 0,
      recalls: 0,
    },
    tutorialStep: 0,
    lastSalesByRegion: { na: 0, eu: 0, asia: 0, india: 0, latam: 0 },
    categoryShare: {},
    seenEvents: [],
    shop: { gold: 60, owned: [], adsFree: false, lastBonusMonth: 0 },
  }
  // Home-region awareness head start.
  const home = homeRegion(opts.country)
  base.awareness[home] = 12
  base.dealers = { na: 0, eu: 0, asia: 0, india: 0, latam: 0, [home]: 1 }
  pushNews(base, `${opts.name} is founded in ${opts.country}. A small workshop, a big dream.`, 'info')
  return base
}

export const DEALER_UPKEEP = 2500

export function dealersOf(s: GameState): Record<RegionId, number> {
  if (s.dealers) return s.dealers
  const home = homeRegion(s.company.country)
  return { na: 0, eu: 0, asia: 0, india: 0, latam: 0, [home]: 1 }
}

export function dealerReach(count: number) {
  return Math.min(1.45, 0.7 + count * 0.11)
}

export function dealerCost(s: GameState, region: RegionId) {
  const existing = dealersOf(s)[region]
  const era = 1 + Math.max(0, s.year - START_YEAR) * 0.02
  const regionMult = region === 'na' || region === 'eu' ? 1.2 : region === 'asia' ? 1 : 0.8
  return Math.round(45000 * (1 + existing * 0.3) * era * regionMult)
}

export function homeRegion(country: string): RegionId {
  if (['United States'].includes(country)) return 'na'
  if (['India'].includes(country)) return 'india'
  if (['Japan', 'Taiwan', 'Thailand', 'Australia'].includes(country)) return 'asia'
  if (['Brazil'].includes(country)) return 'latam'
  return 'eu'
}

export function pushNews(s: GameState, text: string, kind: NewsItem['kind'] = 'info') {
  s.news.unshift({ id: uid(), year: s.year, month: s.month, text, kind })
  if (s.news.length > 80) s.news.length = 80
}

export function researchSpeed(s: GameState) {
  const philo = s.company.philosophy === 'innovation' ? 1.15 : 1
  return clamp(0.6 + s.staff.engineers * 0.06 * s.staff.engineerSkill, 0.6, 2.5) * philo * rndResearchMult(s)
}

export function monthlyResearchPoints(s: GameState) {
  const philo = s.company.philosophy === 'innovation' ? 1.15 : 1
  const racing = s.races.length > 0 ? 1 + s.races.length * 0.1 : 1
  const office = ((s.offices?.rnd ?? 1) - 1) * 2
  return Math.round(s.staff.engineers * 2.2 * s.staff.engineerSkill * philo * racing + 2 + office)
}

export function lineCapacity(s: GameState, automation: number) {
  let mult = manufacturingCapacityMult(s)
  if (s.unlockedTech.includes('assembly_line')) mult *= 1.2
  if (s.unlockedTech.includes('robotics')) mult *= 1.25
  if (s.unlockedTech.includes('digital_factory')) mult *= 1.3
  return Math.round(LINE_BASE_CAPACITY * (1 + 0.5 * automation) * mult)
}

export function workersNeeded(s: GameState) {
  return s.factory.lines.reduce((a, l) => a + Math.round(15 * (1 - l.automation * 0.3)), 0)
}

export function defectRate(s: GameState) {
  let rate = 0.06 * (1 - s.factory.qualityControl * 0.22) * manufacturingDefectMult(s)
  if (s.unlockedTech.includes('quality_circles')) rate *= 0.7
  if (s.unlockedTech.includes('digital_factory')) rate *= 0.6
  return rate
}

export function monthlySalaries(s: GameState) {
  return Math.round(
    s.staff.engineers * SALARIES.engineer +
      s.staff.designers * SALARIES.designer +
      s.staff.marketers * SALARIES.marketer +
      s.factory.workers * SALARIES.worker,
  )
}

export function companyLevelFor(s: GameState) {
  let lvl = 1
  for (const l of COMPANY_LEVELS) {
    if (s.lifetime.unitsSold >= l.minSales && s.reputation >= l.minRep) lvl = l.level
  }
  return lvl
}

export function evAdoption(region: RegionId, year: number) {
  const r = REGIONS.find((x) => x.id === region)!
  const t = year - r.evAdoptionYear
  if (t < -6) return 0.05
  return clamp(0.08 + 0.92 / (1 + Math.exp(-0.35 * t)), 0.05, 1)
}

export function regionMarketUnits(region: RegionId, year: number) {
  const r = REGIONS.find((x) => x.id === region)!
  return (r.baseMarket * Math.pow(1 + r.growth, year - START_YEAR)) / 12
}

interface Entrant {
  owner: 'player' | string
  bikeId: string
  score: number
  price: number
  attract: number
}

export function tickMonth(input: GameState): GameState {
  const s: GameState = structuredClone(input)
  const rec: MonthRecord = {
    year: s.year,
    month: s.month,
    revenue: 0,
    cogs: 0,
    salaries: 0,
    marketing: 0,
    research: 0,
    upkeep: 0,
    interest: 0,
    warranty: 0,
    racing: 0,
    profit: 0,
    unitsSold: 0,
    cash: 0,
    reputation: 0,
    marketShare: 0,
  }

  // 1. Research
  s.researchPoints += monthlyResearchPoints(s)
  if (s.researchQueue) {
    s.researchQueue.monthsLeft -= researchSpeed(s)
    if (s.researchQueue.monthsLeft <= 0) {
      const t = TECH_MAP[s.researchQueue.techId]
      s.unlockedTech.push(t.id)
      s.lifetime.researchCompleted++
      s.researchQueue = null
      pushNews(s, `Research complete: ${t.name}. ${t.unlocks}.`, 'good')
    }
  }

  // 2. Development
  for (const e of s.engines) {
    if (e.status === 'developing') {
      e.devMonthsLeft -= 1
      if (e.devMonthsLeft <= 0) {
        e.status = 'ready'
        pushNews(s, `Engine "${e.name}" has passed dyno validation: ${e.stats.hp} hp, ${e.stats.torque} Nm.`, 'good')
      }
    }
  }
  for (const b of s.bikes) {
    if (b.status === 'developing') {
      const engine = s.engines.find((e) => e.id === b.engineId)
      if (engine && engine.status !== 'ready') continue
      b.devMonthsLeft -= 1
      if (b.devMonthsLeft <= 0) {
        b.status = 'ready'
        b.review = generateReview(b, engine?.type === 'electric', s.competitors, s.year)
        b.launchedYear = s.year
        pushNews(s, `${b.name} prototype complete. Critics score it ${b.review.overall.toFixed(1)}/10: "${b.review.quote}"`, b.review.overall >= 7 ? 'good' : 'info')
      }
    }
  }

  // 3. Production
  const needed = workersNeeded(s)
  const workerFactor = needed > 0 ? clamp(s.factory.workers / needed, 0, 1) : 1
  const haltMonths = s.modifiers.monthsLeft > 0 && (s.modifiers as { halt?: number }).halt ? 1 : 0
  for (const line of s.factory.lines) {
    if (!line.bikeId) continue
    const bike = s.bikes.find((b) => b.id === line.bikeId)
    if (!bike || bike.status !== 'production') continue
    if (haltMonths) continue
    const units = Math.round(lineCapacity(s, line.automation) * workerFactor)
    const cost = units * bike.stats.unitCost * s.modifiers.cost * manufacturingCostMult(s)
    bike.inventory += units
    rec.cogs += cost
  }

  // 4. Market
  const bikesInMarket = s.bikes.filter((b) => b.status === 'production' && b.inventory > 0)
  for (const b of s.bikes) b.lastMonthSales = 0
  let totalMarketUnits = 0
  let playerUnits = 0
  const catUnits: Partial<Record<BikeCategory, { total: number; player: number }>> = {}
  const compUnits: Record<string, number> = {}
  const regionSales: Record<RegionId, number> = { na: 0, eu: 0, asia: 0, india: 0, latam: 0 }
  const difficultyDemand = s.difficulty === 'easy' ? 1.25 : s.difficulty === 'hard' ? 0.85 : 1

  for (const region of REGIONS) {
    const marketUnits = regionMarketUnits(region.id, s.year) * s.modifiers.demand * difficultyDemand
    for (const cat of CATEGORIES) {
      if (cat.unlockYear > s.year) continue
      let demand = marketUnits * interpolateCurve(cat.demandCurve, s.year) * (region.prefs[cat.id] ?? 1)
      if (cat.id === 'electric') demand *= evAdoption(region.id, s.year) * s.modifiers.evDemand
      if (cat.id === 'scooter' && s.modifiers.fuelPrice > 1) demand *= s.modifiers.fuelPrice
      if ((cat.id === 'cruiser' || cat.id === 'touring') && s.modifiers.fuelPrice > 1) demand /= s.modifiers.fuelPrice
      if (demand < 1) continue
      totalMarketUnits += demand

      const entrants: Entrant[] = []
      for (const b of bikesInMarket.filter((x) => x.category === cat.id)) {
        const fair = fairPrice(cat.id, b.stats.overall, s.year)
        const priceFactor = Math.pow(fair / Math.max(b.price, 100), 1.6 * region.priceSensitivity)
        const luxury = s.company.philosophy === 'luxury' ? 1.15 : 1
        const brand = (0.35 + s.reputation / 100 + (s.awareness[region.id] / 100) * 0.6) * dealerReach(dealersOf(s)[region.id])
        const review = 0.7 + ((b.review?.overall ?? 5) / 10) * 0.6
        let regulatory = 1
        if (s.seenEvents.includes('abs_mandate') && region.id === 'eu' && b.abs === 'none' && cat.id !== 'scooter') regulatory *= 0.65
        if (s.seenEvents.includes('emissions_comply') && !['efi', 'efi2'].includes(s.engines.find((e) => e.id === b.engineId)?.fuel ?? '') && cat.id !== 'electric') regulatory *= 0.85
        const age = Math.max(0, s.year - b.launchedYear)
        const freshness = clamp(1.1 - age * 0.04, 0.6, 1.1)
        const attract = Math.exp((b.stats.overall - 50) / 12) * Math.pow(priceFactor * luxury, 1) * brand * review * regulatory * freshness
        entrants.push({ owner: 'player', bikeId: b.id, score: b.stats.overall, price: b.price, attract })
      }
      for (const c of s.competitors) {
        if (!c.alive) continue
        for (const cb of c.lineup.filter((x) => x.category === cat.id)) {
          const fair = fairPrice(cat.id, cb.score, s.year)
          const priceFactor = Math.pow(fair / cb.price, 1.6 * region.priceSensitivity)
          const brand = 0.35 + c.reputation / 100 + 0.25
          const age = Math.max(0, s.year - cb.year)
          const freshness = clamp(1.1 - age * 0.04, 0.6, 1.1)
          // The field was balanced around six rivals; scale each brand down so a 22-brand
          // grid competes for the same slice of demand instead of burying the player.
          const attract = Math.exp((cb.score - 50) / 12) * priceFactor * brand * freshness * COMPETITOR_FIELD_SCALE
          entrants.push({ owner: c.id, bikeId: cb.id, score: cb.score, price: cb.price, attract })
        }
      }
      const total = entrants.reduce((a, e) => a + e.attract, 0)
      if (total <= 0) continue
      const bucket = (catUnits[cat.id] ??= { total: 0, player: 0 })
      bucket.total += demand
      for (const e of entrants) {
        const share = e.attract / total
        const want = demand * share
        if (e.owner === 'player') {
          const b = s.bikes.find((x) => x.id === e.bikeId)!
          const sold = Math.min(Math.floor(want), b.inventory)
          b.inventory -= sold
          b.unitsSold += sold
          b.lastMonthSales += sold
          const rev = sold * b.price * (1 - DEALER_MARGIN)
          b.revenue += rev
          rec.revenue += rev
          rec.unitsSold += sold
          playerUnits += sold
          bucket.player += sold
          regionSales[region.id] += sold
          const engine = s.engines.find((x) => x.id === b.engineId)
          if (engine?.type === 'electric') s.lifetime.evUnitsSold += sold
        } else {
          compUnits[e.owner] = (compUnits[e.owner] ?? 0) + want
        }
      }
    }
  }
  s.lastSalesByRegion = regionSales
  s.categoryShare = Object.fromEntries(Object.entries(catUnits).map(([k, v]) => [k, v.total > 0 ? v.player / v.total : 0]))
  for (const c of s.competitors) c.marketShare = totalMarketUnits > 0 ? (compUnits[c.id] ?? 0) / totalMarketUnits : 0
  rec.marketShare = totalMarketUnits > 0 ? playerUnits / totalMarketUnits : 0

  // Warranty costs scale with poor reliability and defects.
  const defects = defectRate(s)
  for (const b of s.bikes) {
    if (b.lastMonthSales > 0) {
      const relPenalty = clamp((85 - b.stats.reliability) / 40, 0.1, 2)
      rec.warranty += b.lastMonthSales * b.stats.unitCost * defects * relPenalty
    }
    // Inventory holding cost.
    if (b.inventory > 0) rec.upkeep += b.inventory * 6
  }

  // 5. Competitors
  tickCompetitors(s)

  // 6. Finance
  rec.salaries = monthlySalaries(s)
  const salaryMult = (s.modifiers as { salaryMult?: number }).salaryMult ?? 1
  rec.salaries = Math.round(rec.salaries * salaryMult)
  rec.upkeep += s.factory.upkeep + s.factory.lines.length * 4000 + s.factory.lines.reduce((a, l) => a + l.automation * 3000, 0) + officeUpkeep(s)
  for (const camp of s.campaigns) {
    rec.marketing += camp.monthlyBudget
    const eff = 1 + s.staff.marketers * 0.08 * s.staff.marketerSkill
    const eraCost = 1 + Math.max(0, s.year - START_YEAR) * 0.015
    s.awareness[camp.region] = clamp(s.awareness[camp.region] + (camp.monthlyBudget / 20000) * eff * 3 / eraCost, 0, 100)
    camp.monthsLeft -= 1
  }
  s.campaigns = s.campaigns.filter((c) => c.monthsLeft > 0)
  const dealers = dealersOf(s)
  for (const r of REGIONS) {
    rec.upkeep += dealers[r.id] * DEALER_UPKEEP
    s.awareness[r.id] = clamp(s.awareness[r.id] * 0.985 + dealers[r.id] * 0.12, 0, 100)
  }

  rec.interest = Math.round(s.loan * LOAN_RATE)
  s.loan += rec.interest
  // auto-repay a slice of the loan when profitable
  if (s.loan > 0) {
    const repay = Math.min(s.loan, Math.round(s.loan * 0.02))
    s.loan -= repay
    s.cash -= repay
  }

  // 7. Racing
  rec.racing = tickRacing(s)

  rec.profit = rec.revenue - rec.cogs - rec.salaries - rec.marketing - rec.upkeep - rec.interest - rec.warranty - rec.racing
  s.cash += rec.profit
  s.lifetime.revenue += rec.revenue
  s.lifetime.profit += rec.profit
  s.lifetime.unitsSold += rec.unitsSold

  // Bankruptcy protection: forced loans at penalty rate
  if (s.cash < -200000) {
    const emergency = Math.round(-s.cash + 100000)
    s.loan += emergency * 1.1
    s.cash += emergency
    pushNews(s, `The bank has extended an emergency credit line of ${Math.round(emergency / 1000)}k at penalty rates.`, 'bad')
    s.reputation = clamp(s.reputation - 2, 0, 100)
  }

  // 8. Reputation
  let weightedReview = 0
  let soldTotal = 0
  for (const b of s.bikes) {
    if (b.lastMonthSales > 0 && b.review) {
      weightedReview += b.review.overall * b.lastMonthSales
      soldTotal += b.lastMonthSales
    }
  }
  const avgReview = soldTotal > 0 ? weightedReview / soldTotal : 0
  const avgAwareness = REGIONS.reduce((a, r) => a + s.awareness[r.id], 0) / REGIONS.length
  const target = soldTotal > 0 ? clamp(avgReview * 8 - 10 + rec.marketShare * 150 + avgAwareness * 0.15 + s.lifetime.awards * 1.5 + s.lifetime.raceWins * 0.4, 5, 100) : Math.max(5, s.reputation - 10)
  s.reputation = clamp(s.reputation + (target - s.reputation) * 0.035 + s.modifiers.reputationBoost, 0, 100)
  const avgRel = s.bikes.filter((b) => b.status === 'production').reduce((a, b, _, arr) => a + b.stats.reliability / arr.length, 0)
  if (avgRel > 0) s.reliabilityRep = clamp(s.reliabilityRep + (avgRel - s.reliabilityRep) * 0.03, 0, 100)

  const newLevel = companyLevelFor(s)
  if (newLevel > s.company.level) {
    s.company.level = newLevel
    const lvl = COMPANY_LEVELS[newLevel - 1]
    pushNews(s, `${s.company.name} is now a ${lvl.name}! Model slots: ${lvl.slots}, production lines: ${lvl.lines}.`, 'award')
  }

  // 9. Modifiers countdown
  if (s.modifiers.monthsLeft > 0) {
    s.modifiers.monthsLeft -= 1
    if (s.modifiers.monthsLeft <= 0) {
      s.modifiers = { demand: 1, evDemand: 1, fuelPrice: 1, cost: 1, reputationBoost: 0, monthsLeft: 0 }
    }
  }

  // 10. Record
  rec.cash = s.cash
  rec.reputation = s.reputation
  s.history.push(rec)
  if (s.history.length > 240) s.history.shift()

  // 11. Events
  if (!s.activeEvent) {
    const chanceMult = s.difficulty === 'hard' ? 1.3 : 1
    for (const ev of EVENTS) {
      if (ev.year && s.year < ev.year) continue
      if (ev.until && s.year > ev.until) continue
      if (ev.once && s.seenEvents.includes(ev.id)) continue
      if (ev.condition && !ev.condition(s)) continue
      if (Math.random() < ev.chance * chanceMult) {
        s.activeEvent = { id: ev.id, title: ev.title, body: ev.body, choices: ev.choices }
        s.seenEvents.push(ev.id)
        break
      }
    }
  }

  // 12. Achievements
  for (const a of ACHIEVEMENTS) {
    if (!s.achievements.includes(a.id) && a.check(s)) {
      s.achievements.push(a.id)
      pushNews(s, `Achievement unlocked: ${a.name}.`, 'award')
    }
  }

  // 13. Date
  s.month += 1
  if (s.month > 12) {
    s.month = 1
    s.year += 1
    yearEnd(s)
  }
  return s
}

function yearEnd(s: GameState) {
  // Awards
  const candidates = s.bikes.filter((b) => b.status === 'production' && b.review && b.lastMonthSales > 0)
  if (candidates.length) {
    const best = candidates.reduce((a, b) => ((b.review?.overall ?? 0) > (a.review?.overall ?? 0) ? b : a))
    const bench = s.competitors.flatMap((c) => c.lineup.filter((x) => x.category === best.category).map((x) => x.score))
    const benchAvg = bench.length ? bench.reduce((a, b) => a + b, 0) / bench.length : 50
    if ((best.review?.overall ?? 0) >= 7.8 && best.stats.overall > benchAvg + 6 && Math.random() < 0.5) {
      s.lifetime.awards++
      s.reputation = clamp(s.reputation + 5, 0, 100)
      pushNews(s, `${best.name} wins ${CATEGORY_MAP[best.category].name} of the Year ${s.year - 1}!`, 'award')
    }
  }
  // Staff training
  s.staff.engineerSkill = clamp(s.staff.engineerSkill + 0.02, 1, 1.8)
  s.staff.designerSkill = clamp(s.staff.designerSkill + 0.02, 1, 1.8)
  s.staff.marketerSkill = clamp(s.staff.marketerSkill + 0.02, 1, 1.8)
  // Yearly cost inflation on upkeep
  s.factory.upkeep = Math.round(s.factory.upkeep * 1.02)
}

function tickCompetitors(s: GameState) {
  for (const c of s.competitors) {
    if (!c.alive) continue
    c.techLevel += 0.01 * (c.philosophy === 'innovation' ? 1.4 : 1)
    const seed = seedFor(c.id)
    const cats = competitorCategories(c.id)
    for (const cat of cats) {
      const def = CATEGORY_MAP[cat]
      if (def.unlockYear > s.year) continue
      if (def.requiresTech && s.year < (cat === 'electric' ? 2010 + (c.philosophy === 'innovation' ? -2 : 3) : def.unlockYear)) continue
      const existing = c.lineup.filter((b) => b.category === cat)
      const newest = existing.reduce((a, b) => Math.max(a, b.year), 0)
      const age = s.year - newest
      const playerShare = s.categoryShare[cat] ?? 0
      const pressure = playerShare > 0.3 ? 1.8 : 1
      const launchChance = existing.length === 0 ? 0.25 : (age >= 4 ? 0.06 : age >= 2 ? 0.015 : 0) * c.aggression * pressure
      if (Math.random() < launchChance) {
        const nb = makeCompetitorBike(seed, cat, s.year, c.techLevel, Math.random)
        c.lineup = c.lineup.filter((b) => !(b.category === cat && s.year - b.year > 6))
        c.lineup.push(nb)
        pushNews(s, `${c.name} launches the ${nb.name}, a new ${def.name.toLowerCase()} priced at ${formatMoneyShort(nb.price)}.`, 'competitor')
      }
      // Price war response
      if (playerShare > 0.35 && Math.random() < 0.08 * c.aggression) {
        for (const b of existing) b.price = Math.round(b.price * 0.93)
        if (existing.length) pushNews(s, `${c.name} cuts ${def.name.toLowerCase()} prices by 7% in response to your success.`, 'competitor')
      }
    }
    if (c.lineup.length > 10) c.lineup = c.lineup.slice(-10)
    c.reputation = clamp(c.reputation + (Math.random() - 0.5) * 0.6 + (c.marketShare - 0.1) * 0.5, 10, 95)
  }
}

function tickRacing(s: GameState): number {
  let cost = 0
  for (const entry of s.races) {
    const series = RACE_SERIES.find((r) => r.id === entry.seriesId)!
    const bike = s.bikes.find((b) => b.id === entry.bikeId)
    if (!bike) continue
    cost += Math.round(series.entryFee / 12)
    const perf = performanceScore(bike.stats.topSpeed, bike.stats.accel)
    const philo = s.company.philosophy === 'performance' ? 5 : s.company.philosophy === 'adventure' && bike.category === 'offroad' ? 5 : 0
    const dept = s.unlockedTech.includes('race_engineering') ? 4 : 0
    const playerScore = perf * 0.5 + bike.stats.handling * 0.35 + bike.stats.reliability * 0.15 + philo + dept + (Math.random() - 0.5) * 16
    const field = competitorBaseScore(s.year) + series.fieldBonus + (Math.random() - 0.5) * 8
    const diff = playerScore - field
    const position = diff > 10 ? 1 : diff > 5 ? 2 : diff > 1 ? 3 : diff > -4 ? 4 + Math.floor(Math.random() * 3) : 7 + Math.floor(Math.random() * 6)
    const pts = [25, 20, 16, 13, 11, 10, 9, 8, 7, 6, 5, 4][position - 1] ?? 0
    entry.points += pts
    entry.bestFinish = Math.min(entry.bestFinish || 99, position)
    const reliabilityDnf = Math.random() < (100 - bike.stats.reliability) / 400
    if (reliabilityDnf) {
      pushNews(s, `${bike.name} retires from the ${series.name} round with a mechanical failure.`, 'race')
      continue
    }
    if (position === 1) {
      entry.wins++
      s.lifetime.raceWins++
      const repGain = (s.unlockedTech.includes('factory_team') ? 2 : 1) * (series.id === 'world' ? 1.6 : series.id === 'national' ? 1.0 : 0.5)
      s.reputation = clamp(s.reputation + repGain, 0, 100)
      s.cash += series.prize
      s.researchPoints += 20
      pushNews(s, `${bike.name} wins the ${series.name} round! Prize money ${formatMoneyShort(series.prize)}, reputation up.`, 'race')
    } else if (position <= 3) {
      s.reputation = clamp(s.reputation + 0.3, 0, 100)
      s.cash += Math.round(series.prize * 0.3)
      s.researchPoints += 8
    }
    entry.seasonsLeft -= 1
    if (entry.seasonsLeft <= 0) {
      const champion = entry.points >= 160
      if (champion) {
        s.reputation = clamp(s.reputation + 6, 0, 100)
        pushNews(s, `${s.company.name} wins the ${series.name} championship with the ${bike.name}!`, 'award')
      } else {
        pushNews(s, `${series.name} season over: ${entry.points} points, best finish P${entry.bestFinish}.`, 'race')
      }
    }
  }
  s.races = s.races.filter((r) => r.seasonsLeft > 0)
  return cost
}

export function formatMoney(v: number) {
  const abs = Math.abs(v)
  const sign = v < 0 ? '-' : ''
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`
  if (abs >= 1e4) return `${sign}$${(abs / 1e3).toFixed(0)}k`
  return `${sign}$${Math.round(abs).toLocaleString()}`
}

export function formatMoneyShort(v: number) {
  return formatMoney(v)
}

export function formatNumber(v: number) {
  return Math.round(v).toLocaleString()
}

export function applyEventChoice(input: GameState, effectId: string): GameState {
  const s = structuredClone(input)
  const mods = (patch: Partial<GameState['modifiers']> & { halt?: number; salaryMult?: number }, months: number) => {
    s.modifiers = { ...s.modifiers, ...patch, monthsLeft: months }
  }
  const randomRegion = () => REGIONS[Math.floor(Math.random() * REGIONS.length)].id
  switch (effectId) {
    case 'oil_pivot':
      s.cash -= 60000
      mods({ fuelPrice: 1.4, demand: 1 }, 24)
      pushNews(s, 'You repositioned the brand around economy. Scooter demand is surging.', 'good')
      break
    case 'oil_wait':
      mods({ fuelPrice: 1.25, demand: 0.95 }, 18)
      break
    case 'oil2_research':
      s.cash -= 150000
      s.researchPoints += 120
      mods({ fuelPrice: 1.2 }, 12)
      break
    case 'oil2_wait':
      mods({ demand: 0.85, fuelPrice: 1.2 }, 12)
      break
    case 'gfc_finance':
      s.cash -= 400000
      mods({ demand: 0.9 }, 24)
      break
    case 'gfc_cut':
      s.staff.engineers = Math.max(1, Math.round(s.staff.engineers * 0.7))
      s.staff.designers = Math.max(1, Math.round(s.staff.designers * 0.7))
      s.staff.marketers = Math.max(0, Math.round(s.staff.marketers * 0.7))
      s.factory.workers = Math.max(5, Math.round(s.factory.workers * 0.7))
      mods({ demand: 0.65 }, 24)
      break
    case 'ev_boost':
      mods({ evDemand: 1.6 }, 36)
      break
    case 'emissions_comply':
      s.cash -= 250000
      s.researchPoints += 150
      s.seenEvents.push('emissions_comply')
      break
    case 'emissions_lobby':
      s.cash -= 120000
      s.reputation = clamp(s.reputation - 4, 0, 100)
      break
    case 'abs_mandate':
      break
    case 'supplier_pay':
      s.cash -= 90000
      break
    case 'supplier_pause':
      mods({ halt: 1 }, 1)
      s.reputation = clamp(s.reputation - 1, 0, 100)
      break
    case 'fire_rebuild':
      s.cash -= 200000
      break
    case 'fire_insurance':
      s.cash += 100000
      mods({ halt: 1 }, 2)
      break
    case 'viral':
      s.reputation = clamp(s.reputation + 5, 0, 100)
      for (const r of REGIONS) s.awareness[r.id] = clamp(s.awareness[r.id] + 10, 0, 100)
      break
    case 'recall_do': {
      const lastYear = s.history.slice(-12).reduce((a, h) => a + h.unitsSold, 0)
      s.cash -= lastYear * 150
      s.reputation = clamp(s.reputation + 2, 0, 100)
      s.reliabilityRep = clamp(s.reliabilityRep + 5, 0, 100)
      s.lifetime.recalls++
      pushNews(s, `Voluntary recall of ${formatNumber(lastYear)} units completed. Customers appreciate the honesty.`, 'info')
      break
    }
    case 'recall_hide':
      if (Math.random() < 0.4) {
        s.reputation = clamp(s.reputation - 12, 0, 100)
        pushNews(s, 'Scandal: the press reveals a hidden quality issue. Reputation takes a heavy hit.', 'bad')
      }
      break
    case 'celeb_sign':
      s.cash -= 300000
      s.reputation = clamp(s.reputation + 8, 0, 100)
      for (const r of REGIONS) s.awareness[r.id] = clamp(s.awareness[r.id] + 20, 0, 100)
      break
    case 'celeb_free':
      for (const r of REGIONS) s.awareness[r.id] = clamp(s.awareness[r.id] + 6, 0, 100)
      break
    case 'alu_shortage':
      mods({ cost: 1.12 }, 9)
      break
    case 'battery_license':
      s.cash -= 250000
      s.researchPoints += 300
      break
    case 'dealer_sign': {
      s.cash -= 180000
      const r = randomRegion()
      s.awareness[r] = clamp(s.awareness[r] + 25, 0, 100)
      pushNews(s, `Exclusive dealer agreement signed in ${REGIONS.find((x) => x.id === r)!.name}.`, 'good')
      break
    }
    case 'investor_take':
      s.cash += 500000
      s.loan += 600000
      break
    case 'investor_decline':
      s.reputation = clamp(s.reputation + 2, 0, 100)
      break
    case 'strike_agree':
      mods({ salaryMult: 1.15 }, 9999)
      break
    case 'strike_hold':
      mods({ halt: 1 }, 2)
      s.reputation = clamp(s.reputation - 3, 0, 100)
      break
    case 'award':
      s.cash -= 20000
      if (Math.random() < 0.6) {
        s.lifetime.awards++
        s.reputation = clamp(s.reputation + 6, 0, 100)
        pushNews(s, `${s.company.name} wins Motorcycle of the Year!`, 'award')
      } else {
        pushNews(s, 'Close, but the award went to a rival this year.', 'info')
      }
      break
    default:
      break
  }
  s.activeEvent = null
  return s
}

export function describeCompetitor(c: Competitor) {
  return `${c.name} (${c.philosophy})`
}

export function bikeCategoryName(b: BikeDesign) {
  return CATEGORY_MAP[b.category].name
}
