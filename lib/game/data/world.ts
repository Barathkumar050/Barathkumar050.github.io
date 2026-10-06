import type { BikeCategory, CustomerGroup, RegionId, Philosophy } from '../types'

export interface CategoryDef {
  id: BikeCategory
  name: string
  image: string
  unlockYear: number
  requiresTech?: string
  description: string
  customer: CustomerGroup
  weights: {
    performance: number
    handling: number
    comfort: number
    reliability: number
    economy: number
    style: number
    tech: number
    safety: number
  }
  typicalPrice: number
  /** Share of total market at given years (interpolated). [year, share] */
  demandCurve: [number, number][]
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'scooter',
    name: 'Scooter',
    image: '/bikes/scooter.webp',
    unlockYear: 1960,
    description: 'Cheap, light urban transport. Huge volume, thin margins.',
    customer: 'commuter',
    weights: { performance: 0.3, handling: 0.6, comfort: 1.0, reliability: 1.4, economy: 1.6, style: 0.8, tech: 0.4, safety: 0.6 },
    typicalPrice: 1800,
    demandCurve: [[1960, 0.3], [1980, 0.22], [2000, 0.26], [2020, 0.3], [2040, 0.28]],
  },
  {
    id: 'cafe',
    name: 'Cafe Racer',
    image: '/bikes/cafe.webp',
    unlockYear: 1960,
    description: 'Stripped-down classic with clip-ons and a hump seat. Style sells.',
    customer: 'enthusiast',
    weights: { performance: 1.0, handling: 1.1, comfort: 0.4, reliability: 0.8, economy: 0.6, style: 1.8, tech: 0.3, safety: 0.4 },
    typicalPrice: 4200,
    demandCurve: [[1960, 0.18], [1975, 0.1], [1995, 0.04], [2012, 0.1], [2040, 0.08]],
  },
  {
    id: 'cruiser',
    name: 'Cruiser',
    image: '/bikes/cruiser.webp',
    unlockYear: 1960,
    description: 'Low, loud and laid back. Torque and chrome matter more than lap times.',
    customer: 'cruiser',
    weights: { performance: 0.7, handling: 0.3, comfort: 1.3, reliability: 1.1, economy: 0.5, style: 1.6, tech: 0.4, safety: 0.6 },
    typicalPrice: 7000,
    demandCurve: [[1960, 0.14], [1985, 0.18], [2005, 0.2], [2025, 0.12], [2040, 0.08]],
  },
  {
    id: 'offroad',
    name: 'Dual Sport',
    image: '/bikes/offroad.webp',
    unlockYear: 1965,
    description: 'Light, tall and tough. Lives on dirt, survives on the road.',
    customer: 'adventurer',
    weights: { performance: 0.8, handling: 1.3, comfort: 0.6, reliability: 1.4, economy: 0.9, style: 0.6, tech: 0.4, safety: 0.6 },
    typicalPrice: 4500,
    demandCurve: [[1965, 0.08], [1980, 0.14], [2000, 0.1], [2040, 0.08]],
  },
  {
    id: 'naked',
    name: 'Naked',
    image: '/bikes/naked.webp',
    unlockYear: 1972,
    description: 'The all-rounder. Exposed engine, upright ergonomics, broad appeal.',
    customer: 'enthusiast',
    weights: { performance: 1.1, handling: 1.1, comfort: 0.9, reliability: 1.0, economy: 0.9, style: 1.1, tech: 0.9, safety: 0.9 },
    typicalPrice: 6500,
    demandCurve: [[1972, 0.08], [1990, 0.14], [2010, 0.2], [2040, 0.2]],
  },
  {
    id: 'touring',
    name: 'Touring',
    image: '/bikes/touring.webp',
    unlockYear: 1975,
    description: 'Continent crossers. Comfort, luggage and reliability above all.',
    customer: 'tourer',
    weights: { performance: 0.7, handling: 0.5, comfort: 1.8, reliability: 1.4, economy: 0.8, style: 0.7, tech: 1.2, safety: 1.2 },
    typicalPrice: 14000,
    demandCurve: [[1975, 0.04], [1995, 0.08], [2015, 0.08], [2040, 0.06]],
  },
  {
    id: 'sport',
    name: 'Sportbike',
    image: '/bikes/sport.webp',
    unlockYear: 1983,
    description: 'Full fairing, high revs, razor handling. Halo product for the brand.',
    customer: 'enthusiast',
    weights: { performance: 1.9, handling: 1.6, comfort: 0.2, reliability: 0.7, economy: 0.3, style: 1.2, tech: 1.3, safety: 0.7 },
    typicalPrice: 11000,
    demandCurve: [[1983, 0.05], [1998, 0.16], [2010, 0.1], [2040, 0.07]],
  },
  {
    id: 'adventure',
    name: 'Adventure',
    image: '/bikes/adventure.webp',
    unlockYear: 1988,
    description: 'Big, capable and expensive. The modern premium segment.',
    customer: 'adventurer',
    weights: { performance: 0.9, handling: 1.0, comfort: 1.4, reliability: 1.4, economy: 0.9, style: 0.9, tech: 1.3, safety: 1.2 },
    typicalPrice: 15000,
    demandCurve: [[1988, 0.03], [2005, 0.08], [2020, 0.14], [2040, 0.14]],
  },
  {
    id: 'electric',
    name: 'Electric',
    image: '/bikes/electric.webp',
    unlockYear: 2008,
    requiresTech: 'ev_drivetrain',
    description: 'Silent torque. Range, charging and price decide the winner.',
    customer: 'eco',
    weights: { performance: 1.0, handling: 0.9, comfort: 0.9, reliability: 1.0, economy: 1.8, style: 1.0, tech: 1.5, safety: 1.0 },
    typicalPrice: 12000,
    demandCurve: [[2008, 0.01], [2015, 0.03], [2025, 0.12], [2035, 0.3], [2050, 0.45]],
  },
]

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<BikeCategory, CategoryDef>

export interface RegionDef {
  id: RegionId
  name: string
  baseMarket: number
  growth: number
  priceSensitivity: number
  evAdoptionYear: number
  prefs: Partial<Record<BikeCategory, number>>
}

export const REGIONS: RegionDef[] = [
  { id: 'na', name: 'North America', baseMarket: 32000, growth: 0.014, priceSensitivity: 0.7, evAdoptionYear: 2020, prefs: { cruiser: 1.8, touring: 1.6, adventure: 1.2, scooter: 0.3, sport: 1.0 } },
  { id: 'eu', name: 'Europe', baseMarket: 38000, growth: 0.012, priceSensitivity: 0.9, evAdoptionYear: 2017, prefs: { naked: 1.5, adventure: 1.6, sport: 1.3, cafe: 1.3, scooter: 1.0 } },
  { id: 'asia', name: 'East Asia', baseMarket: 60000, growth: 0.022, priceSensitivity: 1.2, evAdoptionYear: 2014, prefs: { scooter: 2.0, naked: 1.1, sport: 1.1, cruiser: 0.5, electric: 1.5 } },
  { id: 'india', name: 'India & South Asia', baseMarket: 50000, growth: 0.035, priceSensitivity: 1.6, evAdoptionYear: 2021, prefs: { scooter: 1.8, cafe: 1.2, offroad: 0.8, naked: 1.0, touring: 0.2, electric: 1.3 } },
  { id: 'latam', name: 'Latin America', baseMarket: 24000, growth: 0.02, priceSensitivity: 1.3, evAdoptionYear: 2026, prefs: { scooter: 1.4, offroad: 1.5, naked: 1.1, cruiser: 0.8 } },
]

export const REGION_MAP = Object.fromEntries(REGIONS.map((r) => [r.id, r])) as Record<RegionId, RegionDef>

export const CUSTOMER_GROUPS: Record<CustomerGroup, { name: string; cares: string }> = {
  commuter: { name: 'Commuters', cares: 'Price, economy and reliability' },
  enthusiast: { name: 'Enthusiasts', cares: 'Power, handling and style' },
  tourer: { name: 'Tourers', cares: 'Comfort, range and features' },
  cruiser: { name: 'Cruiser riders', cares: 'Torque, style and presence' },
  adventurer: { name: 'Adventurers', cares: 'Toughness, suspension and reliability' },
  eco: { name: 'Eco-conscious', cares: 'Range, efficiency and technology' },
}

export const PHILOSOPHIES: Record<Philosophy, { name: string; description: string; bonus: string }> = {
  performance: { name: 'Performance', description: 'Every bike is built to be fastest in class.', bonus: '+8% power, racing results improved, -5% reliability' },
  reliability: { name: 'Reliability', description: 'Bikes that start every morning for twenty years.', bonus: '+10% reliability, lower warranty costs' },
  luxury: { name: 'Luxury', description: 'Premium materials and premium prices.', bonus: 'Customers accept +15% price, lower volume' },
  affordable: { name: 'Affordable', description: 'Mobility for the masses.', bonus: '-8% unit cost, scooters & commuters love you' },
  innovation: { name: 'Innovation', description: 'First to every technology.', bonus: '+15% research speed, tech appeal improved' },
  adventure: { name: 'Adventure', description: 'Built for the long road and the hard trail.', bonus: 'Adventure & dual-sport appeal +12%, racing off-road bonus' },
}

export const COUNTRIES = [
  'United States',
  'United Kingdom',
  'Germany',
  'Italy',
  'Japan',
  'India',
  'Spain',
  'France',
  'Austria',
  'Sweden',
  'Brazil',
  'Australia',
  'Taiwan',
  'Thailand',
  'Czech Republic',
]

export const COMPANY_LEVELS = [
  { level: 1, name: 'Workshop', slots: 2, lines: 1, minSales: 0, minRep: 0 },
  { level: 2, name: 'Small Manufacturer', slots: 3, lines: 2, minSales: 3000, minRep: 20 },
  { level: 3, name: 'Regional Manufacturer', slots: 4, lines: 3, minSales: 15000, minRep: 30 },
  { level: 4, name: 'National Manufacturer', slots: 5, lines: 4, minSales: 50000, minRep: 40 },
  { level: 5, name: 'International Manufacturer', slots: 6, lines: 6, minSales: 150000, minRep: 50 },
  { level: 6, name: 'Global Manufacturer', slots: 8, lines: 8, minSales: 400000, minRep: 60 },
  { level: 7, name: 'Industry Leader', slots: 10, lines: 10, minSales: 1000000, minRep: 72 },
  { level: 8, name: 'Technology Leader', slots: 12, lines: 12, minSales: 2500000, minRep: 85 },
]

export function interpolateCurve(curve: [number, number][], year: number): number {
  if (year <= curve[0][0]) return curve[0][1]
  for (let i = 1; i < curve.length; i++) {
    const [y1, v1] = curve[i]
    const [y0, v0] = curve[i - 1]
    if (year <= y1) {
      const t = (year - y0) / (y1 - y0)
      return v0 + (v1 - v0) * t
    }
  }
  return curve[curve.length - 1][1]
}
