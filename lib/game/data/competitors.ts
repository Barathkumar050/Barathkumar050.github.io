import type { BikeCategory, Competitor, CompetitorBike, Philosophy } from '../types'
import { CATEGORIES, CATEGORY_MAP } from './world'

interface CompetitorSeed {
  id: string
  name: string
  /** Where the brand comes from; shown in the market screen. */
  origin: string
  philosophy: Philosophy
  aggression: number
  color: string
  categories: BikeCategory[]
  modelNames: string[]
}

/**
 * The world's major motorcycle makers, lightly renamed. Every brand keeps the
 * character of its real counterpart (what it builds, how it prices, how hard it fights).
 */
export const COMPETITOR_SEEDS: CompetitorSeed[] = [
  { id: 'hondo', name: 'Hondo', origin: 'Japan', philosophy: 'reliability', aggression: 0.8, color: '#d0021b', categories: ['scooter', 'naked', 'sport', 'touring', 'adventure', 'cruiser'], modelNames: ['CBX', 'Africa Twinn', 'Goldwind', 'Hornett', 'Rebell'] },
  { id: 'yamiha', name: 'Yamiha', origin: 'Japan', philosophy: 'performance', aggression: 0.75, color: '#1b4fd8', categories: ['sport', 'naked', 'scooter', 'offroad', 'adventure'], modelNames: ['R-Won', 'MT-Ten', 'Tenerey', 'Tracker', 'Xmaxx'] },
  { id: 'kawasaky', name: 'Kawasaky', origin: 'Japan', philosophy: 'performance', aggression: 0.7, color: '#4fbf1f', categories: ['sport', 'naked', 'touring', 'cruiser'], modelNames: ['Ninjar', 'Zee-Nine', 'Versyss', 'Vulcann'] },
  { id: 'suzuko', name: 'Suzuko', origin: 'Japan', philosophy: 'affordable', aggression: 0.65, color: '#1a73e8', categories: ['sport', 'naked', 'adventure', 'scooter', 'cruiser'], modelNames: ['Hayabusar', 'GSX-Ar', 'V-Stromm', 'Burgmen', 'Boulevarde'] },
  { id: 'harlay', name: 'Harlay Davidson', origin: 'USA', philosophy: 'luxury', aggression: 0.5, color: '#f26b1d', categories: ['cruiser', 'touring', 'electric'], modelNames: ['Fat Boi', 'Street Glyde', 'Sportstar', 'Road Kingg', 'LiveWyre'] },
  { id: 'royale', name: 'Royale Enfield', origin: 'India', philosophy: 'affordable', aggression: 0.85, color: '#b8862b', categories: ['cafe', 'naked', 'cruiser', 'adventure'], modelNames: ['Classik 350', 'Himalayen', 'Interceptar', 'Meteorr', 'Bullit'] },
  { id: 'ducatti', name: 'Ducatti', origin: 'Italy', philosophy: 'performance', aggression: 0.6, color: '#c8102e', categories: ['sport', 'naked', 'adventure', 'cafe'], modelNames: ['Panigala', 'Monstar', 'Multistrade', 'Scramblar', 'Diavell'] },
  { id: 'bmv', name: 'BMV Motorrad', origin: 'Germany', philosophy: 'innovation', aggression: 0.55, color: '#2f7bd1', categories: ['touring', 'adventure', 'sport', 'naked', 'electric'], modelNames: ['R-Twelve GS', 'S-Thousand RR', 'K-Sixteen', 'F-Nine', 'CE-Oh4'] },
  { id: 'ktn', name: 'KTN', origin: 'Austria', philosophy: 'adventure', aggression: 0.8, color: '#ff6600', categories: ['offroad', 'adventure', 'naked', 'sport'], modelNames: ['Dook', 'Super Advencher', 'EXE', 'SX-Eff'] },
  { id: 'triumf', name: 'Triumf', origin: 'UK', philosophy: 'luxury', aggression: 0.5, color: '#2c3e50', categories: ['cafe', 'naked', 'adventure', 'cruiser'], modelNames: ['Bonnevill', 'Street Tripple', 'Tigar', 'Rockett', 'Thruxtonn'] },
  { id: 'aprilla', name: 'Aprilla', origin: 'Italy', philosophy: 'performance', aggression: 0.6, color: '#111111', categories: ['sport', 'naked', 'scooter'], modelNames: ['RSV-Fore', 'Tuonno', 'SR-GT', 'Tuareg'] },
  { id: 'bajaaj', name: 'Bajaaj', origin: 'India', philosophy: 'affordable', aggression: 0.9, color: '#1f4e9c', categories: ['naked', 'scooter', 'sport', 'electric'], modelNames: ['Pulsarr', 'Dominarr', 'Chetakk', 'Platinna'] },
  { id: 'heero', name: 'Heero MotoCorp', origin: 'India', philosophy: 'affordable', aggression: 0.95, color: '#e4002b', categories: ['scooter', 'naked', 'adventure'], modelNames: ['Splendar', 'Xpulz', 'Glamourr', 'Destinni'] },
  { id: 'tvz', name: 'TVZ Motor', origin: 'India', philosophy: 'reliability', aggression: 0.8, color: '#0b5ea8', categories: ['scooter', 'naked', 'sport', 'electric'], modelNames: ['Apachi', 'Jupitar', 'Rondo 125', 'iQubee'] },
  { id: 'husqvarma', name: 'Husqvarma', origin: 'Sweden', philosophy: 'adventure', aggression: 0.55, color: '#f2d21b', categories: ['offroad', 'naked', 'cafe', 'adventure'], modelNames: ['Svartpilan', 'Vitpilan', 'Norden', 'FE-Fore'] },
  { id: 'motoguzzy', name: 'Moto Guzzy', origin: 'Italy', philosophy: 'luxury', aggression: 0.35, color: '#7a1f1f', categories: ['cafe', 'cruiser', 'touring', 'adventure'], modelNames: ['V-Seven', 'Stelvioo', 'Californya', 'Le Manns'] },
  { id: 'indiana', name: 'Indiana Motorcycle', origin: 'USA', philosophy: 'luxury', aggression: 0.45, color: '#8b1a1a', categories: ['cruiser', 'touring'], modelNames: ['Scoutt', 'Chieff', 'Roadmastar', 'FTR-Twelve'] },
  { id: 'vespo', name: 'Vespo', origin: 'Italy', philosophy: 'luxury', aggression: 0.5, color: '#9fd3e6', categories: ['scooter', 'electric'], modelNames: ['Primavara', 'GTS-Three', 'Sprintt', 'Elettrika'] },
  { id: 'zerro', name: 'Zerro Motorcycles', origin: 'USA', philosophy: 'innovation', aggression: 0.7, color: '#00b36b', categories: ['electric'], modelNames: ['SR-Eff', 'DS-Arr', 'FX-Eee'] },
  { id: 'mvagosta', name: 'MV Agosta', origin: 'Italy', philosophy: 'luxury', aggression: 0.4, color: '#b40019', categories: ['sport', 'naked', 'cafe'], modelNames: ['Brutall', 'F3-Oh', 'Superveloc', 'Dragstar'] },
  { id: 'benelly', name: 'Benelly', origin: 'Italy', philosophy: 'affordable', aggression: 0.7, color: '#2e8b57', categories: ['naked', 'adventure', 'cafe'], modelNames: ['TRK-Fife', 'Leoncinno', 'Imperialle', '752-Ess'] },
  { id: 'cfmotto', name: 'CF Motto', origin: 'China', philosophy: 'affordable', aggression: 0.95, color: '#1e90ff', categories: ['naked', 'adventure', 'sport', 'electric'], modelNames: ['NK-Six', 'MT-Eight', 'Ibexx', 'SR-Won'] },
]

export function competitorBaseScore(year: number) {
  return 48 + Math.max(0, year - 1960) * 0.55
}

const PHILO_SCORE: Record<Philosophy, number> = {
  performance: 5,
  reliability: 3,
  luxury: 4,
  affordable: -4,
  innovation: 6,
  adventure: 2,
}

const PHILO_PRICE: Record<Philosophy, number> = {
  performance: 1.1,
  reliability: 1.0,
  luxury: 1.35,
  affordable: 0.78,
  innovation: 1.15,
  adventure: 1.05,
}

export function makeCompetitorBike(seed: CompetitorSeed, category: BikeCategory, year: number, techLevel: number, rng: () => number): CompetitorBike {
  const cat = CATEGORY_MAP[category]
  const score = Math.min(96, competitorBaseScore(year) + PHILO_SCORE[seed.philosophy] + techLevel + (rng() - 0.5) * 10)
  const eraScale = 1 + Math.max(0, year - 1960) * 0.004
  const price = Math.round(cat.typicalPrice * (0.35 + 1.3 * (score / 100)) * eraScale * PHILO_PRICE[seed.philosophy] * (0.95 + rng() * 0.1))
  const name = `${seed.modelNames[Math.floor(rng() * seed.modelNames.length)]} ${Math.round((200 + rng() * 1000) / 50) * 50}`
  return { id: `${seed.id}-${category}-${year}-${Math.floor(rng() * 1e6)}`, name, category, score, price, year }
}

export function createCompetitors(year: number, difficulty: 'easy' | 'normal' | 'hard', rng: () => number): Competitor[] {
  const techBase = difficulty === 'easy' ? -4 : difficulty === 'hard' ? 4 : 0
  return COMPETITOR_SEEDS.map((seed) => {
    const techLevel = techBase + (rng() - 0.5) * 4
    const lineup = seed.categories
      .filter((c) => CATEGORY_MAP[c].unlockYear <= year && !CATEGORY_MAP[c].requiresTech)
      .map((c) => makeCompetitorBike(seed, c, year, techLevel, rng))
    return {
      id: seed.id,
      name: seed.name,
      philosophy: seed.philosophy,
      reputation: 40 + rng() * 20,
      aggression: seed.aggression,
      techLevel,
      cash: 2_000_000 + rng() * 3_000_000,
      lineup,
      color: seed.color,
      marketShare: 0,
      alive: true,
    }
  })
}

export function competitorCategories(id: string): BikeCategory[] {
  return COMPETITOR_SEEDS.find((s) => s.id === id)?.categories ?? []
}

export function seedFor(id: string) {
  return COMPETITOR_SEEDS.find((s) => s.id === id) ?? COMPETITOR_SEEDS[0]
}

export function brandOrigin(id: string) {
  return COMPETITOR_SEEDS.find((s) => s.id === id)?.origin ?? ''
}

export const ALL_CATEGORY_IDS = CATEGORIES.map((c) => c.id)
