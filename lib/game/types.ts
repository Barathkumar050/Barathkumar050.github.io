export type BikeCategory =
  | 'scooter'
  | 'cafe'
  | 'cruiser'
  | 'offroad'
  | 'naked'
  | 'touring'
  | 'sport'
  | 'adventure'
  | 'electric'

export type CustomerGroup = 'commuter' | 'enthusiast' | 'tourer' | 'cruiser' | 'adventurer' | 'eco'

export type RegionId = 'na' | 'eu' | 'asia' | 'india' | 'latam'

export type Difficulty = 'easy' | 'normal' | 'hard'

export type Philosophy =
  | 'performance'
  | 'reliability'
  | 'luxury'
  | 'affordable'
  | 'innovation'
  | 'adventure'

export type EngineType = 'ice' | 'electric'
export type EngineLayout = 'single' | 'parallel' | 'v' | 'inline3' | 'inline' | 'boxer'
export type CamType = 'ohv' | 'sohc' | 'dohc' | 'vvt'
export type Cooling = 'air' | 'oil' | 'liquid'
export type FuelSystem = 'carb' | 'multicarb' | 'efi' | 'efi2'
export type Ignition = 'points' | 'electronic' | 'ecu'
export type EngineMaterial = 'iron' | 'aluminum' | 'magnesium'
export type EngineTune = 'economy' | 'balanced' | 'performance'
export type BatteryChem = 'lead' | 'liion1' | 'liion2' | 'liion3' | 'solid'
export type MotorType = 'hub' | 'mid' | 'dual'

export interface EngineStats {
  displacement: number
  hp: number
  torque: number
  peakRpm: number
  weight: number
  reliability: number
  economy: number
  emissions: number
  noise: number
  smoothness: number
  unitCost: number
  devCost: number
  devMonths: number
  character: string
}

export interface EngineDesign {
  id: string
  name: string
  type: EngineType
  layout: EngineLayout
  cylinders: number
  bore: number
  stroke: number
  compression: number
  valves: 2 | 4
  cam: CamType
  cooling: Cooling
  fuel: FuelSystem
  ignition: Ignition
  material: EngineMaterial
  tune: EngineTune
  motorKw: number
  batteryKwh: number
  chemistry: BatteryChem
  motorType: MotorType
  stats: EngineStats
  createdYear: number
  status: 'developing' | 'ready'
  devMonthsLeft: number
}

export type FrameType =
  | 'backbone'
  | 'cradle'
  | 'doublecradle'
  | 'perimeter'
  | 'trellis'
  | 'twinspar'
  | 'monocoque'
export type FrameMaterial = 'steel' | 'aluminum' | 'carbon'
export type ForkType = 'telescopic' | 'cartridge' | 'usd' | 'semiactive'
export type ShockType = 'dual' | 'mono' | 'linkage' | 'semiactive'
export type FrontBrake = 'drum' | 'single' | 'twin' | 'radial' | 'monoblock'
export type AbsType = 'none' | 'abs' | 'cornering'
export type WheelType = 'spoke' | 'steel' | 'alloy' | 'forged' | 'carbon'
export type TireType = 'commuter' | 'touring' | 'sport' | 'track' | 'offroad'
export type Fairing = 'none' | 'half' | 'full' | 'touring' | 'winglets'
export type Gearbox = '4' | '5' | '6' | 'cvt' | 'dct' | 'single'
export type Finish = 'gloss' | 'matte' | 'metallic' | 'satin' | 'chrome'
export type ExhaustType = 'stock' | 'twin' | 'slipon' | 'full' | 'megaphone' | 'underseat' | 'titanium'

export interface BikeStats {
  weight: number
  hp: number
  torque: number
  accel: number
  topSpeed: number
  braking: number
  handling: number
  comfort: number
  reliability: number
  safety: number
  economy: number
  range: number
  tech: number
  style: number
  unitCost: number
  devCost: number
  devMonths: number
  appeal: Record<CustomerGroup, number>
  overall: number
}

export interface Review {
  overall: number
  performance: number
  handling: number
  comfort: number
  reliability: number
  technology: number
  value: number
  styling: number
  quote: string
}

export interface BikeDesign {
  id: string
  name: string
  category: BikeCategory
  engineId: string
  frame: FrameType
  frameMaterial: FrameMaterial
  fork: ForkType
  shock: ShockType
  frontBrake: FrontBrake
  rearDisc: boolean
  abs: AbsType
  wheels: WheelType
  tires: TireType
  fairing: Fairing
  exhaust: ExhaustType
  gearbox: Gearbox
  electronics: string[]
  quality: number
  paint: string
  accent: string
  finish: Finish
  stats: BikeStats
  status: 'developing' | 'ready' | 'production' | 'retired'
  devMonthsLeft: number
  generation: number
  launchedYear: number
  price: number
  unitsSold: number
  revenue: number
  inventory: number
  review: Review | null
  lastMonthSales: number
  recallCount: number
}

export interface ProductionLine {
  id: string
  bikeId: string | null
  automation: number
  baseCapacity: number
}

export interface Factory {
  level: number
  lines: ProductionLine[]
  workers: number
  qualityControl: number
  upkeep: number
}

export type OfficeKind = 'rnd' | 'manufacturing'

/** Office levels 1-5. R&D speeds research and development; Manufacturing boosts capacity and quality. */
export interface Offices {
  rnd: number
  manufacturing: number
}

export interface Staff {
  engineers: number
  designers: number
  marketers: number
  engineerSkill: number
  designerSkill: number
  marketerSkill: number
}

export interface MarketingCampaign {
  region: RegionId
  monthlyBudget: number
  monthsLeft: number
}

export interface MonthRecord {
  year: number
  month: number
  revenue: number
  cogs: number
  salaries: number
  marketing: number
  research: number
  upkeep: number
  interest: number
  warranty: number
  racing: number
  profit: number
  unitsSold: number
  cash: number
  reputation: number
  marketShare: number
}

export interface NewsItem {
  id: string
  year: number
  month: number
  text: string
  kind: 'info' | 'good' | 'bad' | 'competitor' | 'award' | 'race' | 'regulation'
}

export interface CompetitorBike {
  id: string
  name: string
  category: BikeCategory
  score: number
  price: number
  year: number
}

export interface Competitor {
  id: string
  name: string
  philosophy: Philosophy
  reputation: number
  aggression: number
  techLevel: number
  cash: number
  lineup: CompetitorBike[]
  color: string
  marketShare: number
  alive: boolean
}

export interface ActiveEvent {
  id: string
  title: string
  body: string
  choices: { label: string; description: string; effectId: string }[]
}

export interface RaceEntry {
  seriesId: string
  bikeId: string
  seasonsLeft: number
  points: number
  wins: number
  bestFinish: number
}

export interface ResearchJob {
  techId: string
  monthsLeft: number
  totalMonths: number
}

export interface Modifiers {
  demand: number
  evDemand: number
  fuelPrice: number
  cost: number
  reputationBoost: number
  monthsLeft: number
}

export interface CompanyState {
  name: string
  country: string
  philosophy: Philosophy
  logoShape: number
  logoColor: string
  logoSecondary?: string
  founded: number
  level: number
}

export interface GameState {
  version: number
  slot: number
  difficulty: Difficulty
  company: CompanyState
  year: number
  month: number
  cash: number
  loan: number
  reputation: number
  reliabilityRep: number
  awareness: Record<RegionId, number>
  researchPoints: number
  unlockedTech: string[]
  researchQueue: ResearchJob | null
  engines: EngineDesign[]
  bikes: BikeDesign[]
  factory: Factory
  offices: Offices
  staff: Staff
  campaigns: MarketingCampaign[]
  competitors: Competitor[]
  history: MonthRecord[]
  news: NewsItem[]
  activeEvent: ActiveEvent | null
  races: RaceEntry[]
  modifiers: Modifiers
  achievements: string[]
  lifetime: {
    unitsSold: number
    revenue: number
    profit: number
    modelsCreated: number
    enginesCreated: number
    raceWins: number
    researchCompleted: number
    evUnitsSold: number
    awards: number
    recalls: number
  }
  tutorialStep: number
  lastSalesByRegion: Record<RegionId, number>
  categoryShare: Partial<Record<BikeCategory, number>>
  seenEvents: string[]
  dealers?: Record<RegionId, number>
  shop?: ShopState
}

export interface ShopState {
  /** Premium currency. */
  gold: number
  /** Ids of one-off shop items already bought. */
  owned: string[]
  adsFree: boolean
  /** Absolute month index (year * 12 + month) of the last claimed ad bonus. */
  lastBonusMonth: number
}
