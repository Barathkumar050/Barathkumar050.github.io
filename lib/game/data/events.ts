import type { ActiveEvent, GameState } from '../types'

export interface EventDef extends ActiveEvent {
  /** Minimum year this can fire. */
  year?: number
  /** Maximum year. */
  until?: number
  /** Monthly probability (0-1) when conditions hold. */
  chance: number
  once?: boolean
  condition?: (s: GameState) => boolean
}

export const EVENTS: EventDef[] = [
  {
    id: 'oil_crisis_73',
    title: 'Oil Crisis',
    body: 'Fuel prices have doubled almost overnight. Queues stretch around the block at every petrol station. Riders are suddenly very interested in how far a tank goes.',
    year: 1973,
    until: 1975,
    chance: 0.25,
    once: true,
    choices: [
      { label: 'Pivot marketing to economy', description: 'Spend 60k. Scooter and commuter demand +40% for 24 months.', effectId: 'oil_pivot' },
      { label: 'Ride it out', description: 'No cost. Large-displacement demand -25% for 18 months.', effectId: 'oil_wait' },
    ],
  },
  {
    id: 'oil_crisis_79',
    title: 'Second Oil Shock',
    body: 'Revolution abroad has sent crude prices soaring again. Economy sells; excess does not.',
    year: 1979,
    until: 1981,
    chance: 0.25,
    once: true,
    choices: [
      { label: 'Launch an efficiency programme', description: 'Spend 150k, gain 120 research points.', effectId: 'oil2_research' },
      { label: 'Accept the downturn', description: 'Market demand -15% for 12 months.', effectId: 'oil2_wait' },
    ],
  },
  {
    id: 'recession_08',
    title: 'Global Financial Crisis',
    body: 'Credit has frozen. Dealers cannot floor-plan inventory and customers cannot get loans. Industry volumes are collapsing.',
    year: 2008,
    until: 2009,
    chance: 0.3,
    once: true,
    choices: [
      { label: 'Offer in-house financing', description: 'Spend 400k. Demand -10% instead of -35% for 24 months.', effectId: 'gfc_finance' },
      { label: 'Cut costs hard', description: 'Fire 30% of staff. Demand -35% for 24 months.', effectId: 'gfc_cut' },
    ],
  },
  {
    id: 'ev_incentives',
    title: 'Government EV Incentives',
    body: 'Several governments announce purchase subsidies for electric two-wheelers.',
    year: 2015,
    chance: 0.06,
    once: true,
    choices: [
      { label: 'Excellent', description: 'Electric demand +60% for 36 months.', effectId: 'ev_boost' },
    ],
  },
  {
    id: 'emissions_reg',
    title: 'New Emissions Regulations',
    body: 'Regulators have announced strict new tailpipe limits. Carburetted engines will struggle to comply.',
    year: 1998,
    chance: 0.08,
    once: true,
    choices: [
      { label: 'Fund compliance engineering', description: 'Spend 250k, gain 150 RP. Bikes without fuel injection lose 15% appeal.', effectId: 'emissions_comply' },
      { label: 'Lobby for delay', description: 'Spend 120k. Reputation -4. Bikes without fuel injection lose 8% appeal.', effectId: 'emissions_lobby' },
    ],
  },
  {
    id: 'abs_mandate',
    title: 'ABS Mandate',
    body: 'Europe will require ABS on all new motorcycles over 125cc. Models without it will lose European sales.',
    year: 2016,
    chance: 0.1,
    once: true,
    choices: [{ label: 'Understood', description: 'Bikes without ABS lose 35% appeal in Europe.', effectId: 'abs_mandate' }],
  },
  {
    id: 'supplier_bankrupt',
    title: 'Supplier Bankruptcy',
    body: 'Your brake component supplier has gone into administration. Parts on the line are running out.',
    chance: 0.012,
    condition: (s) => s.bikes.some((b) => b.status === 'production'),
    choices: [
      { label: 'Air-freight parts from a rival supplier', description: 'Spend 90k, production continues.', effectId: 'supplier_pay' },
      { label: 'Pause production for a month', description: 'No production this month, reputation -1.', effectId: 'supplier_pause' },
    ],
  },
  {
    id: 'factory_fire',
    title: 'Factory Fire',
    body: 'A fire broke out in the paint shop overnight. Nobody was hurt, but the damage is significant.',
    chance: 0.006,
    condition: (s) => s.factory.lines.length > 0,
    choices: [
      { label: 'Rebuild immediately', description: 'Spend 200k, minimal disruption.', effectId: 'fire_rebuild' },
      { label: 'Claim insurance, wait', description: 'Lose production for 2 months, get 100k.', effectId: 'fire_insurance' },
    ],
  },
  {
    id: 'viral_review',
    title: 'Viral Review',
    body: 'A hugely popular motorcycle journalist has published a glowing review of your latest model.',
    chance: 0.02,
    condition: (s) => s.bikes.some((b) => b.status === 'production' && (b.review?.overall ?? 0) >= 7),
    choices: [{ label: 'Share it everywhere', description: 'Reputation +5, awareness +10 in all regions.', effectId: 'viral' }],
  },
  {
    id: 'quality_issue',
    title: 'Quality Issue Detected',
    body: 'Warranty data shows a pattern of failures. Engineers suspect a batch of faulty wiring harnesses.',
    chance: 0.015,
    condition: (s) => s.bikes.some((b) => b.status === 'production' && b.stats.reliability < 65),
    choices: [
      { label: 'Issue a voluntary recall', description: 'Spend 150 per unit sold last year. Reputation +2, reliability reputation +5.', effectId: 'recall_do' },
      { label: 'Quietly fix on the line', description: 'No cost now. 40% chance of a scandal later (reputation -12).', effectId: 'recall_hide' },
    ],
  },
  {
    id: 'celebrity',
    title: 'Celebrity Spotted',
    body: 'A film star was photographed riding one of your bikes through the city. The photos are everywhere.',
    chance: 0.012,
    condition: (s) => s.bikes.some((b) => b.status === 'production'),
    choices: [
      { label: 'Sign them as ambassador', description: 'Spend 300k. Reputation +8, awareness +20 everywhere.', effectId: 'celeb_sign' },
      { label: 'Enjoy the free publicity', description: 'Awareness +6 everywhere.', effectId: 'celeb_free' },
    ],
  },
  {
    id: 'material_shortage',
    title: 'Aluminium Shortage',
    body: 'Smelter strikes have pushed aluminium prices up 40%.',
    chance: 0.01,
    choices: [{ label: 'Absorb it', description: 'Unit costs +12% for 9 months.', effectId: 'alu_shortage' }],
  },
  {
    id: 'battery_breakthrough',
    title: 'Battery Breakthrough',
    body: 'A university lab has published a cell design your engineers can license cheaply.',
    year: 2012,
    chance: 0.015,
    condition: (s) => s.unlockedTech.includes('ev_drivetrain'),
    choices: [
      { label: 'License it', description: 'Spend 250k, gain 300 RP.', effectId: 'battery_license' },
      { label: 'Pass', description: 'Nothing happens.', effectId: 'none' },
    ],
  },
  {
    id: 'dealer_offer',
    title: 'Dealer Network Offer',
    body: 'A regional dealer group wants to carry your brand exclusively, but demands a signing bonus.',
    chance: 0.012,
    condition: (s) => s.company.level >= 2,
    choices: [
      { label: 'Sign the deal', description: 'Spend 180k. Awareness +25 in a random region.', effectId: 'dealer_sign' },
      { label: 'Decline', description: 'Nothing happens.', effectId: 'none' },
    ],
  },
  {
    id: 'investor',
    title: 'Investor Approach',
    body: 'A venture fund offers a cash injection in exchange for a say in your product strategy.',
    chance: 0.01,
    condition: (s) => s.cash < 150000,
    choices: [
      { label: 'Take the money', description: 'Gain 500k cash. Loan +600k at normal interest.', effectId: 'investor_take' },
      { label: 'Stay independent', description: 'Reputation +2.', effectId: 'investor_decline' },
    ],
  },
  {
    id: 'strike',
    title: 'Workers Strike',
    body: 'The union is demanding a 15% raise. The line has stopped.',
    chance: 0.008,
    condition: (s) => s.factory.workers > 40,
    choices: [
      { label: 'Agree to the raise', description: 'Worker salaries +15% permanently.', effectId: 'strike_agree' },
      { label: 'Hold firm', description: 'No production for 2 months. Reputation -3.', effectId: 'strike_hold' },
    ],
  },
  {
    id: 'award_nomination',
    title: 'Industry Award Nomination',
    body: 'Your model has been shortlisted for Motorcycle of the Year.',
    chance: 0.02,
    condition: (s) => s.bikes.some((b) => b.status === 'production' && (b.review?.overall ?? 0) >= 7.5),
    choices: [{ label: 'Attend the ceremony', description: 'Spend 20k. 60% chance to win: reputation +6, demand for that model +30%.', effectId: 'award' }],
  },
]

export const EVENT_MAP = Object.fromEntries(EVENTS.map((e) => [e.id, e])) as Record<string, EventDef>
