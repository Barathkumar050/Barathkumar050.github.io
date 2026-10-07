import type { BikeCategory, BikeDesign, EngineDesign } from '../types'

export type ShopKind = 'bike' | 'engine' | 'chassis' | 'exhaust' | 'boost' | 'premium'

export type EnginePreset = Omit<EngineDesign, 'id' | 'createdYear' | 'status' | 'devMonthsLeft' | 'stats'>
type BikePreset = Omit<BikeDesign, 'id' | 'engineId' | 'status' | 'devMonthsLeft' | 'launchedYear' | 'price' | 'unitsSold' | 'revenue' | 'inventory' | 'review' | 'lastMonthSales' | 'recallCount' | 'stats'>

export interface ShopItem {
  id: string
  kind: ShopKind
  name: string
  tagline: string
  description: string
  image: string
  /** Premium currency price. */
  gold?: number
  /** Simulated real-money price for premium items (no charge is ever made). */
  usd?: string
  /** Shown as the "free with ad" style badge. */
  featured?: boolean
  /** One-off items can only be bought once. */
  once?: boolean
  payload:
    | { type: 'bike'; category: BikeCategory; engine: EnginePreset; bike: BikePreset }
    | { type: 'engine'; engine: EnginePreset }
    | { type: 'tech'; techs: string[] }
    | { type: 'cash'; amount: number }
    | { type: 'rp'; amount: number }
    | { type: 'adsFree' }
    | { type: 'gold'; amount: number }
}

const ice = (p: Partial<EnginePreset> & Pick<EnginePreset, 'name' | 'layout' | 'cylinders' | 'bore' | 'stroke'>): EnginePreset => ({
  type: 'ice',
  compression: 10.5,
  valves: 4,
  cam: 'dohc',
  cooling: 'liquid',
  fuel: 'efi',
  ignition: 'electronic',
  material: 'aluminum',
  tune: 'balanced',
  motorKw: 0,
  batteryKwh: 0,
  chemistry: 'liion1',
  motorType: 'mid',
  ...p,
})

const bike = (p: Partial<BikePreset> & Pick<BikePreset, 'name' | 'category'>): BikePreset => ({
  frame: 'perimeter',
  frameMaterial: 'aluminum',
  fork: 'usd',
  shock: 'linkage',
  frontBrake: 'radial',
  rearDisc: true,
  abs: 'abs',
  wheels: 'alloy',
  tires: 'sport',
  fairing: 'none',
  exhaust: 'full',
  gearbox: '6',
  electronics: ['traction_control'],
  quality: 4,
  paint: '#e4002b',
  accent: '#111111',
  finish: 'gloss',
  generation: 1,
  ...p,
})

export const SHOP_ITEMS: ShopItem[] = [
  /* ---------- Exclusive bikes ---------- */
  {
    id: 'bike_hyper',
    kind: 'bike',
    name: 'Falcon RR Concept',
    tagline: 'Exclusive hyperbike',
    description: 'A finished 1000cc inline-four superbike, engine included. Skips development entirely and lands in your range ready to produce.',
    image: '/bikes/sport.webp',
    gold: 180,
    once: true,
    featured: true,
    payload: {
      type: 'bike',
      category: 'sport',
      engine: ice({ name: 'Falcon 1000 I4', layout: 'inline', cylinders: 4, bore: 76, stroke: 55, compression: 13, tune: 'performance', material: 'magnesium' }),
      bike: bike({ name: 'Falcon RR', category: 'sport', fairing: 'full', frame: 'twinspar', wheels: 'forged', tires: 'track', frontBrake: 'monoblock', exhaust: 'titanium', electronics: ['traction_control', 'riding_modes', 'quickshifter', 'imu'], quality: 5, paint: '#ffd43b', accent: '#111111' }),
    },
  },
  {
    id: 'bike_cruiser',
    kind: 'bike',
    name: 'Baron Heritage 1800',
    tagline: 'Exclusive cruiser',
    description: 'Big air-cooled V-twin, chrome everywhere, instant showroom hero. Arrives developed and ready to sell.',
    image: '/bikes/cruiser.webp',
    gold: 150,
    once: true,
    payload: {
      type: 'bike',
      category: 'cruiser',
      engine: ice({ name: 'Heritage 1800 V2', layout: 'v', cylinders: 2, bore: 100, stroke: 112, compression: 9.5, cooling: 'air', cam: 'ohv', valves: 2, tune: 'economy' }),
      bike: bike({ name: 'Baron Heritage', category: 'cruiser', frame: 'doublecradle', frameMaterial: 'steel', fork: 'telescopic', shock: 'dual', wheels: 'spoke', tires: 'touring', exhaust: 'twin', electronics: ['cruise'], quality: 4, paint: '#0b2d7a', accent: '#e9ecef' }),
    },
  },
  {
    id: 'bike_ev',
    kind: 'bike',
    name: 'Volt Arrow EV',
    tagline: 'Exclusive electric',
    description: 'A silent 110 kW electric naked with a 17 kWh pack. The electric drivetrain comes fully developed.',
    image: '/bikes/electric.webp',
    gold: 200,
    once: true,
    payload: {
      type: 'bike',
      category: 'electric',
      engine: { ...ice({ name: 'Arrow Drive 110', layout: 'single', cylinders: 1, bore: 1, stroke: 1 }), type: 'electric', motorKw: 110, batteryKwh: 17, chemistry: 'liion2', motorType: 'mid' },
      bike: bike({ name: 'Volt Arrow', category: 'electric', frame: 'trellis', gearbox: 'single', exhaust: 'stock', electronics: ['traction_control', 'tft'], paint: '#3ccb4f', accent: '#111111' }),
    },
  },
  {
    id: 'bike_adv',
    kind: 'bike',
    name: 'Summit 900 Rally',
    tagline: 'Exclusive adventure',
    description: 'Parallel-twin globetrotter with long-travel suspension and spoked wheels. Ready for production on day one.',
    image: '/bikes/adventure.webp',
    gold: 160,
    once: true,
    payload: {
      type: 'bike',
      category: 'adventure',
      engine: ice({ name: 'Summit 900 P2', layout: 'parallel', cylinders: 2, bore: 86, stroke: 77, compression: 11.5, tune: 'economy' }),
      bike: bike({ name: 'Summit Rally', category: 'adventure', frame: 'trellis', frameMaterial: 'steel', wheels: 'spoke', tires: 'offroad', fairing: 'half', shock: 'mono', electronics: ['traction_control', 'riding_modes', 'cruise'], paint: '#ff6a1a', accent: '#111111' }),
    },
  },

  /* ---------- Custom engines ---------- */
  {
    id: 'eng_triple',
    kind: 'engine',
    name: 'Trident 765 Triple',
    tagline: 'Custom engine',
    description: 'A characterful DOHC inline-three, developed and ready to drop into any frame.',
    image: '/parts/engines/inline.webp',
    gold: 90,
    once: true,
    payload: { type: 'engine', engine: ice({ name: 'Trident 765 I3', layout: 'inline3', cylinders: 3, bore: 78, stroke: 53, compression: 12.5, tune: 'performance' }) },
  },
  {
    id: 'eng_boxer',
    kind: 'engine',
    name: 'Alpine 1250 Boxer',
    tagline: 'Custom engine',
    description: 'Smooth flat-twin with shaft-friendly torque. Perfect for tourers and big adventure bikes.',
    image: '/parts/engines/boxer.webp',
    gold: 90,
    once: true,
    payload: { type: 'engine', engine: ice({ name: 'Alpine 1250 B2', layout: 'boxer', cylinders: 2, bore: 102, stroke: 76, compression: 12, cooling: 'oil', tune: 'economy' }) },
  },
  {
    id: 'eng_v4',
    kind: 'engine',
    name: 'Corsa 1100 V4',
    tagline: 'Custom engine',
    description: 'Race-bred 90 degree V4 with a magnesium block. The most powerful engine money can buy.',
    image: '/parts/engines/v.webp',
    gold: 140,
    once: true,
    payload: { type: 'engine', engine: ice({ name: 'Corsa 1100 V4', layout: 'v', cylinders: 4, bore: 81, stroke: 53, compression: 13.5, material: 'magnesium', tune: 'performance' }) },
  },
  {
    id: 'eng_single',
    kind: 'engine',
    name: 'Trail 450 Single',
    tagline: 'Custom engine',
    description: 'Light, punchy enduro single. Cheap to build and nearly unbreakable.',
    image: '/parts/engines/single.webp',
    gold: 50,
    once: true,
    payload: { type: 'engine', engine: ice({ name: 'Trail 450 S1', layout: 'single', cylinders: 1, bore: 95, stroke: 63, compression: 12, tune: 'balanced' }) },
  },

  /* ---------- Chassis & exhaust packs ---------- */
  {
    id: 'chassis_pack',
    kind: 'chassis',
    name: 'Chassis Masterclass',
    tagline: 'Unlock all frames',
    description: 'Instantly unlocks trellis, perimeter, twin-spar and monocoque frames plus aluminium frame construction.',
    image: '/parts/frames/trellis.webp',
    gold: 120,
    once: true,
    payload: { type: 'tech', techs: ['double_cradle', 'perimeter', 'trellis', 'alu_frame', 'twin_spar', 'monocoque'] },
  },
  {
    id: 'suspension_pack',
    kind: 'chassis',
    name: 'Suspension Lab',
    tagline: 'Unlock all suspension',
    description: 'Monoshock, linkage, cartridge and upside-down forks straight away. Semi-active stays in R&D.',
    image: '/parts/forks/usd.webp',
    gold: 80,
    once: true,
    payload: { type: 'tech', techs: ['monoshock', 'cartridge_fork', 'linkage', 'usd_fork'] },
  },
  {
    id: 'exhaust_pack',
    kind: 'exhaust',
    name: 'Race Exhaust Kit',
    tagline: 'Performance & titanium pipes',
    description: 'Unlocks megaphone, slip-on, full-system and titanium race exhausts. Louder, lighter, faster.',
    image: '/parts/exhausts/titanium.webp',
    gold: 70,
    once: true,
    payload: { type: 'tech', techs: ['performance_exhaust', 'titanium_exhaust'] },
  },
  {
    id: 'brake_pack',
    kind: 'chassis',
    name: 'Brake Package',
    tagline: 'Discs, radial calipers, ABS',
    description: 'Unlocks disc brakes, twin discs, radial calipers and ABS for every model.',
    image: '/parts/brakes/radial.webp',
    gold: 70,
    once: true,
    payload: { type: 'tech', techs: ['disc_brake', 'twin_disc', 'radial_caliper', 'abs'] },
  },

  /* ---------- Boosts ---------- */
  { id: 'cash_s', kind: 'boost', name: 'Investor Cheque', tagline: '+$250,000', description: 'A friendly investor wires a quarter million into the company account.', image: '/art/jackstand.webp', gold: 40, payload: { type: 'cash', amount: 250_000 } },
  { id: 'cash_l', kind: 'boost', name: 'Venture Round', tagline: '+$1,500,000', description: 'Series A money. No strings, no board seat.', image: '/art/jackstand.webp', gold: 180, payload: { type: 'cash', amount: 1_500_000 } },
  { id: 'rp_pack', kind: 'boost', name: 'Research Grant', tagline: '+120 research points', description: 'A government grant for clean mobility research.', image: '/parts/internals/block.webp', gold: 60, payload: { type: 'rp', amount: 120 } },

  /* ---------- Premium ---------- */
  { id: 'ads_free', kind: 'premium', name: 'Remove Ads', tagline: 'Ad-free forever', description: 'Removes every ad banner and makes the daily bonus instant. Supports development of the game.', image: '/icons/icon-192.png', usd: '$3.99', once: true, featured: true, payload: { type: 'adsFree' } },
  { id: 'gold_s', kind: 'premium', name: 'Pouch of Gold', tagline: '120 gold', description: 'A handful of gold for exclusive bikes and packs.', image: '/icons/icon-192.png', usd: '$1.99', payload: { type: 'gold', amount: 120 } },
  { id: 'gold_m', kind: 'premium', name: 'Chest of Gold', tagline: '400 gold', description: 'Best value. Enough for an exclusive bike and an engine.', image: '/icons/icon-192.png', usd: '$4.99', payload: { type: 'gold', amount: 400 } },
  { id: 'gold_l', kind: 'premium', name: 'Vault of Gold', tagline: '1,200 gold', description: 'Everything in the shop, several times over.', image: '/icons/icon-192.png', usd: '$9.99', payload: { type: 'gold', amount: 1200 } },
]

export const SHOP_TABS: { id: ShopKind | 'all'; label: string }[] = [
  { id: 'all', label: 'Featured' },
  { id: 'bike', label: 'Exclusive bikes' },
  { id: 'engine', label: 'Engines' },
  { id: 'chassis', label: 'Chassis & brakes' },
  { id: 'exhaust', label: 'Exhaust' },
  { id: 'boost', label: 'Boosts' },
  { id: 'premium', label: 'Premium' },
]

export const AD_BONUS_GOLD = 15
export const STARTING_GOLD = 60
