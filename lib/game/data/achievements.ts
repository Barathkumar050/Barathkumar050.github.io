import type { GameState } from '../types'

export interface AchievementDef {
  id: string
  name: string
  description: string
  check: (s: GameState) => boolean
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_engine', name: 'First Fire', description: 'Design your first engine.', check: (s) => s.lifetime.enginesCreated >= 1 },
  { id: 'first_bike', name: 'First Motorcycle', description: 'Design your first motorcycle.', check: (s) => s.lifetime.modelsCreated >= 1 },
  { id: 'first_sale', name: 'First Sale', description: 'Sell your first motorcycle.', check: (s) => s.lifetime.unitsSold >= 1 },
  { id: 'thousand', name: 'A Thousand Riders', description: 'Sell 1,000 motorcycles.', check: (s) => s.lifetime.unitsSold >= 1000 },
  { id: 'ten_thousand', name: 'Ten Thousand Strong', description: 'Sell 10,000 motorcycles.', check: (s) => s.lifetime.unitsSold >= 10000 },
  { id: 'hundred_thousand', name: 'Mass Producer', description: 'Sell 100,000 motorcycles.', check: (s) => s.lifetime.unitsSold >= 100000 },
  { id: 'million', name: 'One Million Motorcycles', description: 'Sell 1,000,000 motorcycles.', check: (s) => s.lifetime.unitsSold >= 1000000 },
  { id: 'millionaire', name: 'Million-Dollar Company', description: 'Hold 1,000,000 in cash.', check: (s) => s.cash >= 1000000 },
  { id: 'tycoon', name: 'Tycoon', description: 'Hold 50,000,000 in cash.', check: (s) => s.cash >= 50000000 },
  { id: 'first_research', name: 'Laboratory', description: 'Complete your first research project.', check: (s) => s.lifetime.researchCompleted >= 1 },
  { id: 'ten_research', name: 'Research Institute', description: 'Complete 10 research projects.', check: (s) => s.lifetime.researchCompleted >= 10 },
  { id: 'all_research', name: 'Technology Pioneer', description: 'Complete 40 research projects.', check: (s) => s.lifetime.researchCompleted >= 40 },
  { id: 'first_win', name: 'Chequered Flag', description: 'Win a race.', check: (s) => s.lifetime.raceWins >= 1 },
  { id: 'ten_wins', name: 'Racing Dynasty', description: 'Win 10 races.', check: (s) => s.lifetime.raceWins >= 10 },
  { id: 'ev_pioneer', name: 'EV Pioneer', description: 'Sell an electric motorcycle.', check: (s) => s.lifetime.evUnitsSold >= 1 },
  { id: 'ev_leader', name: 'Electric Leader', description: 'Sell 10,000 electric motorcycles.', check: (s) => s.lifetime.evUnitsSold >= 10000 },
  { id: 'rep50', name: 'Respected', description: 'Reach 50 brand reputation.', check: (s) => s.reputation >= 50 },
  { id: 'rep80', name: 'Legendary Brand', description: 'Reach 80 brand reputation.', check: (s) => s.reputation >= 80 },
  { id: 'level3', name: 'Regional Player', description: 'Become a Regional Manufacturer.', check: (s) => s.company.level >= 3 },
  { id: 'level5', name: 'Going Global', description: 'Become an International Manufacturer.', check: (s) => s.company.level >= 5 },
  { id: 'level7', name: 'Industry Leader', description: 'Become the Industry Leader.', check: (s) => s.company.level >= 7 },
  { id: 'five_models', name: 'Full Range', description: 'Have 5 models in production at once.', check: (s) => s.bikes.filter((b) => b.status === 'production').length >= 5 },
  { id: 'inline_four', name: 'Four Pots', description: 'Design an inline-four engine.', check: (s) => s.engines.some((e) => e.layout === 'inline' && e.cylinders === 4) },
  { id: 'big_power', name: 'Two Hundred', description: 'Design an engine with 200 hp or more.', check: (s) => s.engines.some((e) => e.stats.hp >= 200) },
  { id: 'fast', name: 'Three Hundred Club', description: 'Design a bike with a top speed over 300 km/h.', check: (s) => s.bikes.some((b) => b.stats.topSpeed >= 300) },
  { id: 'reliable', name: 'Bulletproof', description: 'Design a bike with 90+ reliability.', check: (s) => s.bikes.some((b) => b.stats.reliability >= 90) },
  { id: 'nine_review', name: 'Critics\' Darling', description: 'Receive a review of 9.0 or higher.', check: (s) => s.bikes.some((b) => (b.review?.overall ?? 0) >= 9) },
  { id: 'award', name: 'Motorcycle of the Year', description: 'Win an industry award.', check: (s) => s.lifetime.awards >= 1 },
  { id: 'debt_free', name: 'Debt Free', description: 'Have no loan with over 1M in cash.', check: (s) => s.loan === 0 && s.cash >= 1000000 },
  { id: 'factory_big', name: 'Megafactory', description: 'Run 6 or more production lines.', check: (s) => s.factory.lines.length >= 6 },
  { id: 'century', name: 'A Century of Progress', description: 'Reach the year 2060.', check: (s) => s.year >= 2060 },
  { id: 'market_share', name: 'Market Mover', description: 'Hold 25% global market share.', check: (s) => (s.history.at(-1)?.marketShare ?? 0) >= 0.25 },
  { id: 'all_categories', name: 'Something for Everyone', description: 'Have produced a bike in every category.', check: (s) => new Set(s.bikes.map((b) => b.category)).size >= 9 },
  { id: 'survivor', name: 'Survivor', description: 'Recover from below 0 cash to above 500k.', check: (s) => s.history.some((h) => h.cash < 0) && s.cash > 500000 },
]

export interface RaceSeries {
  id: string
  name: string
  requiresTech: string
  year: number
  entryFee: number
  prize: number
  fieldBonus: number
  evOnly?: boolean
  description: string
}

export const RACE_SERIES: RaceSeries[] = [
  { id: 'club', name: 'National Club Cup', requiresTech: 'race_dept', year: 1960, entryFee: 30000, prize: 15000, fieldBonus: 0, description: 'Amateur grids, real lessons. Cheap way to build a name.' },
  { id: 'national', name: 'Superbike Championship', requiresTech: 'race_engineering', year: 1975, entryFee: 150000, prize: 80000, fieldBonus: 8, description: 'Production-based machines, serious manufacturers.' },
  { id: 'world', name: 'World Grand Prix', requiresTech: 'factory_team', year: 1985, entryFee: 600000, prize: 400000, fieldBonus: 16, description: 'The pinnacle. Victory here sells bikes on every continent.' },
  { id: 'ev', name: 'Electric Cup', requiresTech: 'ev_drivetrain', year: 2012, entryFee: 200000, prize: 120000, fieldBonus: 6, evOnly: true, description: 'Silent racing for the electric age.' },
]
