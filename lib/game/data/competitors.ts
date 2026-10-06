import type { BikeCategory, Competitor, CompetitorBike, Philosophy } from '../types'
import { CATEGORIES, CATEGORY_MAP } from './world'

interface CompetitorSeed {
  id: string
  name: string
  philosophy: Philosophy
  aggression: number
  color: string
  categories: BikeCategory[]
  modelNames: string[]
}

export const COMPETITOR_SEEDS: CompetitorSeed[] = [
  { id: 'vortex', name: 'Vortex Motorworks', philosophy: 'performance', aggression: 0.8, color: '#c8102e', categories: ['sport', 'naked', 'cafe'], modelNames: ['Cyclone', 'Tempest', 'Gale', 'Squall'] },
  { id: 'ironcrest', name: 'Ironcrest', philosophy: 'luxury', aggression: 0.4, color: '#8d9aab', categories: ['cruiser', 'touring'], modelNames: ['Sovereign', 'Heritage', 'Baron', 'Regent'] },
  { id: 'apex', name: 'Apex Dynamics', philosophy: 'innovation', aggression: 0.7, color: '#22c8a8', categories: ['sport', 'adventure', 'electric'], modelNames: ['Vector', 'Quantum', 'Pulse', 'Matrix'] },
  { id: 'northstar', name: 'Northstar Motors', philosophy: 'reliability', aggression: 0.5, color: '#1f5fd1', categories: ['naked', 'touring', 'adventure'], modelNames: ['Polaris', 'Boreal', 'Fjord', 'Aurora'] },
  { id: 'velora', name: 'Velora', philosophy: 'affordable', aggression: 0.9, color: '#f5c242', categories: ['scooter', 'naked', 'offroad', 'electric'], modelNames: ['Zippa', 'Via', 'Piccolo', 'Rondo'] },
  { id: 'titan', name: 'Titan Forge', philosophy: 'adventure', aggression: 0.6, color: '#ff6a1a', categories: ['adventure', 'offroad', 'cruiser'], modelNames: ['Ridgeback', 'Trailhead', 'Summit', 'Basalt'] },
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
  return COMPETITOR_SEEDS.find((s) => s.id === id)!
}

export const ALL_CATEGORY_IDS = CATEGORIES.map((c) => c.id)
