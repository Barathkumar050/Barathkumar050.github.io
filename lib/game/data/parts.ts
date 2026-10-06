export interface PartOption<T extends string = string> {
  id: T
  name: string
  tech?: string
  year?: number
  description: string
  cost: number
  weight: number
  /** Generic stat modifiers used by the calculators. */
  mods?: Partial<{
    handling: number
    comfort: number
    reliability: number
    braking: number
    style: number
    tech: number
    safety: number
    drag: number
    power: number
    economy: number
    smoothness: number
    stiffness: number
  }>
}

export const ENGINE_LAYOUTS: PartOption[] = [
  { id: 'single', name: 'Single', description: 'Simple, light, cheap. Vibrates.', cost: 0, weight: 0, mods: { smoothness: -20, reliability: 5 } },
  { id: 'parallel', name: 'Parallel Twin', tech: 'parallel_twin', description: 'Compact and versatile.', cost: 200, weight: 8, mods: { smoothness: 0 } },
  { id: 'v', name: 'V Configuration', tech: 'v_twin', description: 'Narrow, torquey, characterful.', cost: 350, weight: 10, mods: { smoothness: 5, style: 8 } },
  { id: 'boxer', name: 'Boxer', tech: 'boxer', description: 'Low centre of gravity, perfect primary balance.', cost: 400, weight: 12, mods: { smoothness: 15, handling: 3, style: 4 } },
  { id: 'inline3', name: 'Inline Triple', tech: 'inline_triple', description: 'Torque of a twin, top end of a four. Howls.', cost: 430, weight: 11, mods: { smoothness: 10, power: 0.03, style: 6 } },
  { id: 'inline', name: 'Inline Four', tech: 'inline_four', description: 'Smooth, high-revving.', cost: 500, weight: 14, mods: { smoothness: 18 } },
]

export interface ExhaustOption extends PartOption {
  /** Audio shaping applied on top of the recorded engine sample. */
  sound: { gain: number; lowpass: number; bass: number; rate: number }
}

export const EXHAUSTS: ExhaustOption[] = [
  { id: 'stock', name: 'Stock Muffler', description: 'Quiet, heavy, legal everywhere.', cost: 0, weight: 0, mods: { reliability: 2 }, sound: { gain: 0.55, lowpass: 1400, bass: 0, rate: 1 } },
  { id: 'twin', name: 'Twin Pipes', description: 'A silencer each side. Classic look.', cost: 140, weight: 3, mods: { style: 5, comfort: 1 }, sound: { gain: 0.7, lowpass: 2200, bass: 3, rate: 0.98 } },
  { id: 'megaphone', name: 'Megaphone', tech: 'performance_exhaust', description: 'Open cone. Loud, light and raw.', cost: 220, weight: -4, mods: { power: 0.04, style: 7, comfort: -4, reliability: -1 }, sound: { gain: 1, lowpass: 5200, bass: 6, rate: 1.03 } },
  { id: 'slipon', name: 'Slip-on Can', tech: 'performance_exhaust', description: 'Aftermarket style silencer.', cost: 260, weight: -2, mods: { power: 0.03, style: 4 }, sound: { gain: 0.85, lowpass: 3400, bass: 2, rate: 1 } },
  { id: 'full', name: 'Full System', tech: 'performance_exhaust', year: 1975, description: 'Tuned headers and collector. Real power.', cost: 480, weight: -5, mods: { power: 0.07, style: 4, tech: 3 }, sound: { gain: 0.9, lowpass: 4200, bass: 4, rate: 1.02 } },
  { id: 'underseat', name: 'Under-seat Exhaust', tech: 'full_fairing', year: 1994, description: 'Pipes routed under the tail. Sharp looks.', cost: 620, weight: 1, mods: { style: 10, handling: 1, comfort: -3, tech: 4 }, sound: { gain: 0.8, lowpass: 3800, bass: 1, rate: 1.05 } },
  { id: 'titanium', name: 'Titanium Race System', tech: 'titanium_exhaust', description: 'Featherweight, ear-splitting, expensive.', cost: 1500, weight: -9, mods: { power: 0.09, style: 8, tech: 8, comfort: -5 }, sound: { gain: 1, lowpass: 6500, bass: 5, rate: 1.06 } },
]

export const CAM_TYPES: PartOption[] = [
  { id: 'ohv', name: 'Pushrod OHV', description: 'Old-school and reliable, limited revs.', cost: 0, weight: 0, mods: { reliability: 6 } },
  { id: 'sohc', name: 'SOHC', tech: 'sohc', description: 'Single overhead cam. Revs harder.', cost: 120, weight: 1, mods: { power: 0.08 } },
  { id: 'dohc', name: 'DOHC', tech: 'dohc', description: 'Dual cams, direct actuation.', cost: 280, weight: 2, mods: { power: 0.16, reliability: -2 } },
  { id: 'vvt', name: 'VVT', tech: 'vvt', description: 'Variable timing. Torque everywhere.', cost: 520, weight: 3, mods: { power: 0.2, economy: 0.08 } },
]

export const COOLING: PartOption[] = [
  { id: 'air', name: 'Air', description: 'Fins and airflow. Light and simple.', cost: 0, weight: 0, mods: { reliability: -4 } },
  { id: 'oil', name: 'Air / Oil', tech: 'oil_cooling', description: 'Oil cooler keeps temperatures sane.', cost: 90, weight: 2, mods: { reliability: 2, power: 0.04 } },
  { id: 'liquid', name: 'Liquid', tech: 'liquid_cooling', description: 'Radiator and water jacket.', cost: 260, weight: 6, mods: { reliability: 8, power: 0.12, smoothness: 5 } },
]

export const FUEL_SYSTEMS: PartOption[] = [
  { id: 'carb', name: 'Single Carburetor', description: 'One carb feeds everything.', cost: 0, weight: 0 },
  { id: 'multicarb', name: 'Multi-Carb', tech: 'multicarb', description: 'One carb per cylinder.', cost: 150, weight: 2, mods: { power: 0.06, economy: -0.03 } },
  { id: 'efi', name: 'Fuel Injection', tech: 'efi', description: 'Electronic fuelling.', cost: 380, weight: 1, mods: { power: 0.08, economy: 0.14, reliability: 6, tech: 10 } },
  { id: 'efi2', name: 'Ride-by-Wire EFI', tech: 'ride_by_wire', description: 'Electronic throttle bodies.', cost: 560, weight: 1, mods: { power: 0.1, economy: 0.18, reliability: 6, tech: 20 } },
]

export const IGNITIONS: PartOption[] = [
  { id: 'points', name: 'Points', description: 'Mechanical contact breaker.', cost: 0, weight: 0, mods: { reliability: -6 } },
  { id: 'electronic', name: 'Electronic', tech: 'electronic_ignition', description: 'Transistorised, no maintenance.', cost: 80, weight: 0, mods: { reliability: 6, power: 0.02 } },
  { id: 'ecu', name: 'Digital ECU', tech: 'efi', description: 'Mapped ignition timing.', cost: 160, weight: 0, mods: { reliability: 8, power: 0.04, economy: 0.04 } },
]

export const ENGINE_MATERIALS: PartOption[] = [
  { id: 'iron', name: 'Cast Iron', description: 'Heavy, cheap, durable.', cost: 0, weight: 0, mods: { reliability: 4 } },
  { id: 'aluminum', name: 'Aluminium', tech: 'alu_engine', description: 'Light castings, better heat shedding.', cost: 180, weight: -9, mods: { reliability: 0 } },
  { id: 'magnesium', name: 'Magnesium', tech: 'mag_engine', description: 'Exotic weight saving.', cost: 650, weight: -14, mods: { reliability: -3, tech: 5 } },
]

export const TUNES: PartOption[] = [
  { id: 'economy', name: 'Economy', description: 'Mild cams, low revs, long life.', cost: 0, weight: 0, mods: { power: -0.12, economy: 0.18, reliability: 8 } },
  { id: 'balanced', name: 'Balanced', description: 'A little of everything.', cost: 60, weight: 0 },
  { id: 'performance', name: 'Performance', description: 'Hot cams, high revs, hard life.', cost: 220, weight: 0, mods: { power: 0.15, economy: -0.14, reliability: -8 } },
]

export const BATTERY_CHEMS: PartOption[] = [
  { id: 'liion1', name: 'Early Li-Ion', tech: 'ev_drivetrain', description: '150 Wh/kg, pricey.', cost: 0, weight: 0 },
  { id: 'liion2', name: 'Improved Li-Ion', tech: 'liion2', description: '200 Wh/kg.', cost: 0, weight: 0 },
  { id: 'liion3', name: 'High-Density Li-Ion', tech: 'liion3', description: '260 Wh/kg with active cooling.', cost: 0, weight: 0 },
  { id: 'solid', name: 'Solid-State', tech: 'solid_state', description: '400 Wh/kg, fast charging, safe.', cost: 0, weight: 0 },
]

export const BATTERY_SPECS: Record<string, { whPerKg: number; costPerKwh: number; reliability: number }> = {
  lead: { whPerKg: 40, costPerKwh: 150, reliability: 50 },
  liion1: { whPerKg: 150, costPerKwh: 650, reliability: 62 },
  liion2: { whPerKg: 200, costPerKwh: 380, reliability: 72 },
  liion3: { whPerKg: 260, costPerKwh: 220, reliability: 80 },
  solid: { whPerKg: 400, costPerKwh: 180, reliability: 90 },
}

export const MOTOR_TYPES: PartOption[] = [
  { id: 'hub', name: 'Hub Motor', tech: 'ev_drivetrain', description: 'Motor in the rear wheel. Simple, heavy unsprung mass.', cost: 300, weight: 6, mods: { handling: -6 } },
  { id: 'mid', name: 'Mid-Drive', tech: 'mid_drive', description: 'Frame-mounted motor with belt drive.', cost: 700, weight: 0, mods: { handling: 4, power: 0.08 } },
  { id: 'dual', name: 'Dual Motor', tech: 'dual_motor', description: 'Two motors, torque vectoring.', cost: 1600, weight: 12, mods: { handling: 6, power: 0.25, tech: 15, safety: 8 } },
]

export const FRAMES: PartOption[] = [
  { id: 'backbone', name: 'Backbone', description: 'A single spine tube. Cheap and light but flexy.', cost: 150, weight: 14, mods: { stiffness: 30, comfort: 4 } },
  { id: 'cradle', name: 'Single Cradle', description: 'One downtube cradles the engine.', cost: 220, weight: 18, mods: { stiffness: 45 } },
  { id: 'doublecradle', name: 'Double Cradle', tech: 'double_cradle', description: 'Twin downtubes. Stiff and heavy.', cost: 320, weight: 24, mods: { stiffness: 60 } },
  { id: 'trellis', name: 'Trellis', tech: 'trellis', description: 'Triangulated tubes. Light and stiff.', cost: 520, weight: 15, mods: { stiffness: 75, style: 10 } },
  { id: 'perimeter', name: 'Perimeter', tech: 'perimeter', description: 'Beams around the engine.', cost: 560, weight: 20, mods: { stiffness: 80 } },
  { id: 'twinspar', name: 'Twin-Spar', tech: 'twin_spar', description: 'Modern superbike architecture.', cost: 820, weight: 16, mods: { stiffness: 95, tech: 6 } },
  { id: 'monocoque', name: 'Monocoque', tech: 'monocoque', description: 'Structural bodywork.', cost: 1800, weight: 9, mods: { stiffness: 100, tech: 15, style: 8 } },
]

export const FRAME_MATERIALS: PartOption[] = [
  { id: 'steel', name: 'Steel', description: 'Strong, cheap, heavy.', cost: 0, weight: 0, mods: { reliability: 4 } },
  { id: 'aluminum', name: 'Aluminium', tech: 'alu_frame', description: 'Roughly 35% lighter.', cost: 420, weight: -7, mods: { handling: 5 } },
  { id: 'carbon', name: 'Carbon Fibre', tech: 'carbon', description: 'Exotic and feather-light.', cost: 2400, weight: -11, mods: { handling: 8, tech: 10, style: 8, reliability: -3 } },
]

export const FORKS: PartOption[] = [
  { id: 'telescopic', name: 'Telescopic', description: 'Basic damper-rod forks.', cost: 180, weight: 0 },
  { id: 'cartridge', name: 'Cartridge', tech: 'cartridge_fork', description: 'Real damping circuits.', cost: 420, weight: 0, mods: { handling: 8, comfort: 6 } },
  { id: 'usd', name: 'Upside-Down', tech: 'usd_fork', description: 'Stiffer, lighter unsprung mass.', cost: 780, weight: -1, mods: { handling: 14, comfort: 4, style: 6 } },
  { id: 'semiactive', name: 'Semi-Active', tech: 'semi_active', description: 'Electronically adaptive damping.', cost: 1900, weight: 1, mods: { handling: 18, comfort: 18, tech: 15 } },
]

export const SHOCKS: PartOption[] = [
  { id: 'dual', name: 'Twin Shocks', description: 'Classic look, limited travel.', cost: 140, weight: 0, mods: { style: 4 } },
  { id: 'mono', name: 'Monoshock', tech: 'monoshock', description: 'Central shock with more travel.', cost: 320, weight: -2, mods: { handling: 8, comfort: 6 } },
  { id: 'linkage', name: 'Linkage Mono', tech: 'linkage', description: 'Rising-rate linkage.', cost: 480, weight: -1, mods: { handling: 12, comfort: 10 } },
  { id: 'semiactive', name: 'Semi-Active', tech: 'semi_active', description: 'Adapts to load and road.', cost: 1500, weight: 1, mods: { handling: 15, comfort: 20, tech: 12 } },
]

export const FRONT_BRAKES: PartOption[] = [
  { id: 'drum', name: 'Drum', description: 'Fades when hot.', cost: 60, weight: 0, mods: { braking: 30 } },
  { id: 'single', name: 'Single Disc', tech: 'disc_brake', description: 'Hydraulic disc.', cost: 220, weight: 1, mods: { braking: 55, tech: 3 } },
  { id: 'twin', name: 'Twin Disc', tech: 'twin_disc', description: 'Two front discs.', cost: 420, weight: 3, mods: { braking: 72, tech: 5 } },
  { id: 'radial', name: 'Radial Calipers', tech: 'radial_caliper', description: 'Radially mounted twin calipers.', cost: 760, weight: 2, mods: { braking: 86, tech: 8, style: 4 } },
  { id: 'monoblock', name: 'Monoblock', tech: 'monoblock', description: 'Billet calipers, maximum feel.', cost: 1300, weight: 1, mods: { braking: 96, tech: 10, style: 6 } },
]

export const ABS_OPTIONS: PartOption[] = [
  { id: 'none', name: 'None', description: 'Rider skill only.', cost: 0, weight: 0 },
  { id: 'abs', name: 'ABS', tech: 'abs', description: 'Anti-lock braking.', cost: 380, weight: 2, mods: { safety: 25, braking: 6, tech: 8 } },
  { id: 'cornering', name: 'Cornering ABS', tech: 'cornering_abs', description: 'Lean-sensitive ABS.', cost: 720, weight: 2, mods: { safety: 40, braking: 10, tech: 16 } },
]

export const WHEELS: PartOption[] = [
  { id: 'spoke', name: 'Wire Spoke', description: 'Classic, tough, heavy.', cost: 160, weight: 0, mods: { style: 6, comfort: 3 } },
  { id: 'steel', name: 'Pressed Steel', description: 'Cheapest option.', cost: 90, weight: 2, mods: { style: -6 } },
  { id: 'alloy', name: 'Cast Alloy', tech: 'alloy_wheels', description: 'Lighter and stiffer.', cost: 320, weight: -4, mods: { handling: 6, tech: 3 } },
  { id: 'forged', name: 'Forged Alloy', tech: 'forged_wheels', description: 'Half the unsprung mass.', cost: 1200, weight: -8, mods: { handling: 12, tech: 6, style: 4 } },
  { id: 'carbon', name: 'Carbon', tech: 'carbon', description: 'Ultimate lightness.', cost: 3200, weight: -11, mods: { handling: 16, tech: 10, style: 8, reliability: -2 } },
]

export const TIRES: PartOption[] = [
  { id: 'commuter', name: 'Commuter', description: 'Long life, modest grip.', cost: 80, weight: 0, mods: { economy: 0.04, reliability: 3, handling: -4 } },
  { id: 'touring', name: 'Touring', description: 'Mileage with decent grip.', cost: 140, weight: 0, mods: { comfort: 6, handling: 2 } },
  { id: 'sport', name: 'Sport Radial', tech: 'radial_tires', description: 'Grip for the road.', cost: 220, weight: -1, mods: { handling: 12, braking: 5, economy: -0.03 } },
  { id: 'track', name: 'Track', tech: 'radial_tires', description: 'Maximum grip, short life.', cost: 340, weight: -1, mods: { handling: 18, braking: 8, comfort: -6, economy: -0.06, reliability: -4 } },
  { id: 'offroad', name: 'Knobby', description: 'Dirt grip.', cost: 160, weight: 1, mods: { handling: -2, comfort: -3 } },
]

export const FAIRINGS: PartOption[] = [
  { id: 'none', name: 'None', description: 'Naked.', cost: 0, weight: 0, mods: { drag: 0.62 } },
  { id: 'half', name: 'Half Fairing', tech: 'half_fairing', description: 'Headlight cowl and screen.', cost: 240, weight: 4, mods: { drag: 0.55, comfort: 4 } },
  { id: 'full', name: 'Full Fairing', tech: 'full_fairing', description: 'Fully enclosed.', cost: 620, weight: 9, mods: { drag: 0.46, comfort: 5, style: 4 } },
  { id: 'touring', name: 'Touring Fairing', tech: 'full_fairing', description: 'Tall screen and panniers.', cost: 980, weight: 22, mods: { drag: 0.5, comfort: 22, safety: 4 } },
  { id: 'winglets', name: 'Aero Winglets', tech: 'winglets', description: 'Downforce wings on a full fairing.', cost: 1400, weight: 10, mods: { drag: 0.44, handling: 6, tech: 12, style: 6 } },
]

export const GEARBOXES: PartOption[] = [
  { id: '4', name: '4-Speed', description: 'Simple and cheap.', cost: 160, weight: 0, mods: { reliability: 3 } },
  { id: '5', name: '5-Speed', description: 'The classic.', cost: 240, weight: 1 },
  { id: '6', name: '6-Speed', year: 1972, description: 'Closer ratios, better economy at speed.', cost: 340, weight: 2, mods: { economy: 0.04, power: 0.02 } },
  { id: 'cvt', name: 'CVT Automatic', description: 'Twist and go. Scooter staple.', cost: 220, weight: 3, mods: { comfort: 8, economy: -0.04, reliability: -2 } },
  { id: 'dct', name: 'Dual-Clutch', tech: 'ride_by_wire', description: 'Automatic with instant shifts.', cost: 1100, weight: 8, mods: { comfort: 12, tech: 14, reliability: -2 } },
  { id: 'single', name: 'Single-Speed', tech: 'ev_drivetrain', description: 'Electric direct drive.', cost: 120, weight: -6, mods: { reliability: 8, comfort: 6 } },
]

export const ELECTRONICS: PartOption[] = [
  { id: 'cruise', name: 'Cruise Control', tech: 'cruise', description: 'Lock a speed on the highway.', cost: 120, weight: 0, mods: { comfort: 8, tech: 5 } },
  { id: 'riding_modes', name: 'Riding Modes', tech: 'riding_modes', description: 'Rain / Road / Sport maps.', cost: 90, weight: 0, mods: { tech: 8, safety: 6 } },
  { id: 'traction_control', name: 'Traction Control', tech: 'traction_control', description: 'Stops wheelspin.', cost: 180, weight: 0, mods: { tech: 10, safety: 14 } },
  { id: 'quickshifter', name: 'Quickshifter', tech: 'quickshifter', description: 'Clutchless shifting.', cost: 160, weight: 0, mods: { tech: 7, handling: 2 } },
  { id: 'imu', name: 'IMU Package', tech: 'imu', description: 'Lean-sensitive electronics.', cost: 260, weight: 0, mods: { tech: 12, safety: 10 } },
  { id: 'tft', name: 'TFT Dash', tech: 'tft', description: 'Colour display, phone connectivity.', cost: 220, weight: 0, mods: { tech: 10, style: 4 } },
  { id: 'led', name: 'LED Lighting', tech: 'led', description: 'Bright, modern lighting.', cost: 110, weight: -1, mods: { tech: 4, style: 5, safety: 4 } },
  { id: 'radar', name: 'Radar Assist', tech: 'radar', description: 'Adaptive cruise, blind spot.', cost: 900, weight: 1, mods: { tech: 20, safety: 18, comfort: 6 } },
]

export const QUALITY_TIERS = [
  { level: 1, name: 'Budget', costMult: 0.85, reliability: -8, style: -8, comfort: -6 },
  { level: 2, name: 'Standard', costMult: 1.0, reliability: 0, style: 0, comfort: 0 },
  { level: 3, name: 'Premium', costMult: 1.22, reliability: 5, style: 8, comfort: 6 },
  { level: 4, name: 'Luxury', costMult: 1.5, reliability: 8, style: 14, comfort: 12 },
  { level: 5, name: 'Bespoke', costMult: 2.0, reliability: 10, style: 22, comfort: 16 },
]

export const PAINT_COLORS = [
  { name: 'Racing Red', hex: '#c8102e' },
  { name: 'Signal Orange', hex: '#ff6a1a' },
  { name: 'Sunburst Yellow', hex: '#f2c230' },
  { name: 'British Green', hex: '#1f5a3a' },
  { name: 'Teal Mist', hex: '#22c8a8' },
  { name: 'Ocean Blue', hex: '#1f5fd1' },
  { name: 'Midnight Navy', hex: '#15213a' },
  { name: 'Plum', hex: '#6a2c6e' },
  { name: 'Pearl White', hex: '#e9ecef' },
  { name: 'Silver', hex: '#a9b1ba' },
  { name: 'Gunmetal', hex: '#4a5560' },
  { name: 'Jet Black', hex: '#121417' },
]

export function optionAvailable(opt: PartOption, unlocked: string[], year: number) {
  if (opt.tech && !unlocked.includes(opt.tech)) return false
  if (opt.year && year < opt.year) return false
  return true
}

export function findOpt<T extends string>(list: PartOption<T>[], id: string): PartOption<T> {
  return list.find((o) => o.id === id) ?? list[0]
}
