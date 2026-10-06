export type TechCategory =
  | 'engine'
  | 'chassis'
  | 'suspension'
  | 'brakes'
  | 'electronics'
  | 'aero'
  | 'materials'
  | 'manufacturing'
  | 'electric'
  | 'racing'

export interface TechDef {
  id: string
  name: string
  category: TechCategory
  year: number
  rp: number
  cost: number
  months: number
  prereqs: string[]
  description: string
  unlocks: string
}

export const TECH_CATEGORIES: Record<TechCategory, { name: string }> = {
  engine: { name: 'Engine' },
  chassis: { name: 'Chassis' },
  suspension: { name: 'Suspension' },
  brakes: { name: 'Brakes' },
  electronics: { name: 'Electronics' },
  aero: { name: 'Aerodynamics' },
  materials: { name: 'Materials' },
  manufacturing: { name: 'Manufacturing' },
  electric: { name: 'Electric' },
  racing: { name: 'Racing' },
}

export const TECHS: TechDef[] = [
  // ENGINE
  { id: 'parallel_twin', name: 'Parallel Twin', category: 'engine', year: 1960, rp: 40, cost: 60000, months: 6, prereqs: [], description: 'Two cylinders side by side. Smoother and more powerful than a single.', unlocks: 'Parallel twin engine layout' },
  { id: 'v_twin', name: 'V-Twin', category: 'engine', year: 1960, rp: 50, cost: 70000, months: 6, prereqs: [], description: 'Narrow, torquey and full of character. The cruiser heart.', unlocks: 'V-twin engine layout' },
  { id: 'sohc', name: 'Overhead Cam (SOHC)', category: 'engine', year: 1962, rp: 60, cost: 80000, months: 7, prereqs: [], description: 'A single overhead cam allows higher revs than pushrods.', unlocks: 'SOHC valvetrain' },
  { id: 'inline_triple', name: 'Inline Triple', category: 'engine', year: 1968, rp: 90, cost: 120000, months: 8, prereqs: ['parallel_twin'], description: 'The best of twins and fours in one package.', unlocks: 'Inline-3 engine layout' },
  { id: 'inline_triple', name: 'Inline Triple', category: 'engine', year: 1968, rp: 95, cost: 120000, months: 7, prereqs: ['parallel_twin'], description: 'Three cylinders in a row: twin torque, four-cylinder top end and an unmistakable howl.', unlocks: 'Inline-3 engine layout' },
  { id: 'inline_four', name: 'Inline Four', category: 'engine', year: 1969, rp: 120, cost: 160000, months: 9, prereqs: ['parallel_twin', 'sohc'], description: 'Smooth, high-revving multi-cylinder power.', unlocks: 'Inline-4 engine layout' },
  { id: 'performance_exhaust', name: 'Tuned Exhausts', category: 'engine', year: 1963, rp: 40, cost: 45000, months: 4, prereqs: [], description: 'Header lengths, collectors and megaphones tuned on the dyno.', unlocks: 'Megaphone, slip-on and full exhaust systems' },
  { id: 'titanium_exhaust', name: 'Titanium Exhausts', category: 'materials', year: 1996, rp: 220, cost: 380000, months: 8, prereqs: ['performance_exhaust'], description: 'Aerospace tubing for race-grade systems.', unlocks: 'Titanium race exhaust' },
  { id: 'boxer', name: 'Boxer Twin', category: 'engine', year: 1965, rp: 80, cost: 100000, months: 8, prereqs: ['parallel_twin'], description: 'Horizontally opposed cylinders with a very low centre of gravity.', unlocks: 'Boxer engine layout' },
  { id: 'dohc', name: 'Double Overhead Cam', category: 'engine', year: 1972, rp: 140, cost: 180000, months: 9, prereqs: ['sohc'], description: 'Two cams, direct valve actuation, stratospheric redlines.', unlocks: 'DOHC valvetrain' },
  { id: 'four_valve', name: '4-Valve Heads', category: 'engine', year: 1975, rp: 130, cost: 170000, months: 8, prereqs: ['sohc'], description: 'More valve area means more air and more power.', unlocks: '4 valves per cylinder' },
  { id: 'oil_cooling', name: 'Oil Cooling', category: 'engine', year: 1968, rp: 70, cost: 90000, months: 6, prereqs: [], description: 'An oil cooler keeps a hard-working air-cooled engine alive.', unlocks: 'Air/oil cooling' },
  { id: 'liquid_cooling', name: 'Liquid Cooling', category: 'engine', year: 1976, rp: 160, cost: 200000, months: 10, prereqs: ['oil_cooling'], description: 'Stable temperatures allow higher compression and tighter tolerances.', unlocks: 'Liquid cooling' },
  { id: 'multicarb', name: 'Multi-Carburetor Bank', category: 'engine', year: 1965, rp: 60, cost: 70000, months: 5, prereqs: ['parallel_twin'], description: 'One carburetor per cylinder for crisper response.', unlocks: 'Multiple carburetors' },
  { id: 'electronic_ignition', name: 'Electronic Ignition', category: 'engine', year: 1974, rp: 90, cost: 110000, months: 6, prereqs: [], description: 'No more points to adjust. Reliability jumps.', unlocks: 'Electronic ignition' },
  { id: 'efi', name: 'Fuel Injection', category: 'engine', year: 1985, rp: 220, cost: 320000, months: 12, prereqs: ['electronic_ignition', 'multicarb'], description: 'Precise electronic fuelling improves economy, emissions and power.', unlocks: 'EFI and digital ECU' },
  { id: 'inline_six', name: 'Inline Six', category: 'engine', year: 1978, rp: 240, cost: 350000, months: 12, prereqs: ['inline_four'], description: 'Silky, heavy, and utterly unique.', unlocks: 'Inline-6 layout' },
  { id: 'v_four', name: 'V-Four', category: 'engine', year: 1982, rp: 260, cost: 380000, months: 12, prereqs: ['v_twin', 'inline_four'], description: 'Compact four-cylinder power with V-twin character.', unlocks: 'V4 engine layout' },
  { id: 'vvt', name: 'Variable Valve Timing', category: 'engine', year: 2004, rp: 420, cost: 700000, months: 14, prereqs: ['dohc', 'efi'], description: 'Torque everywhere and a wild top end.', unlocks: 'VVT valvetrain' },
  { id: 'ride_by_wire', name: 'Ride-by-Wire', category: 'engine', year: 2006, rp: 380, cost: 650000, months: 12, prereqs: ['efi'], description: 'Electronic throttle enables riding modes and traction control.', unlocks: 'Advanced EFI; required for rider aids' },
  { id: 'alu_engine', name: 'Aluminium Engine Castings', category: 'engine', year: 1966, rp: 80, cost: 100000, months: 7, prereqs: [], description: 'Lighter cases and cylinders.', unlocks: 'Aluminium engine material' },
  { id: 'mag_engine', name: 'Magnesium Castings', category: 'engine', year: 1996, rp: 300, cost: 500000, months: 10, prereqs: ['alu_engine'], description: 'Exotic, expensive, feather-light engine covers.', unlocks: 'Magnesium engine material' },
  // CHASSIS
  { id: 'double_cradle', name: 'Double Cradle Frame', category: 'chassis', year: 1960, rp: 40, cost: 50000, months: 5, prereqs: [], description: 'Twin downtubes for a stiffer, heavier frame.', unlocks: 'Double cradle frame' },
  { id: 'perimeter', name: 'Perimeter Frame', category: 'chassis', year: 1980, rp: 180, cost: 260000, months: 10, prereqs: ['double_cradle'], description: 'Beams wrap the engine for a short, rigid path between axles.', unlocks: 'Perimeter frame' },
  { id: 'trellis', name: 'Trellis Frame', category: 'chassis', year: 1978, rp: 150, cost: 220000, months: 9, prereqs: ['double_cradle'], description: 'Triangulated steel tubes. Light, stiff and beautiful.', unlocks: 'Trellis frame' },
  { id: 'alu_frame', name: 'Aluminium Frame', category: 'chassis', year: 1984, rp: 220, cost: 340000, months: 11, prereqs: ['perimeter'], description: 'Welded aluminium beams shed serious weight.', unlocks: 'Aluminium frame material' },
  { id: 'twin_spar', name: 'Twin-Spar Frame', category: 'chassis', year: 1988, rp: 260, cost: 400000, months: 11, prereqs: ['alu_frame'], description: 'The definitive superbike chassis.', unlocks: 'Twin-spar frame' },
  { id: 'monocoque', name: 'Monocoque Chassis', category: 'chassis', year: 2008, rp: 480, cost: 900000, months: 14, prereqs: ['twin_spar', 'carbon'], description: 'The bodywork is the frame.', unlocks: 'Monocoque chassis' },
  // SUSPENSION
  { id: 'monoshock', name: 'Monoshock', category: 'suspension', year: 1974, rp: 120, cost: 150000, months: 8, prereqs: [], description: 'One central shock with more travel and better control.', unlocks: 'Monoshock rear' },
  { id: 'cartridge_fork', name: 'Cartridge Forks', category: 'suspension', year: 1980, rp: 140, cost: 180000, months: 8, prereqs: [], description: 'Proper damping circuits inside the fork.', unlocks: 'Cartridge fork' },
  { id: 'linkage', name: 'Rising-Rate Linkage', category: 'suspension', year: 1981, rp: 160, cost: 200000, months: 8, prereqs: ['monoshock'], description: 'Progressive rear suspension.', unlocks: 'Linkage monoshock' },
  { id: 'usd_fork', name: 'Upside-Down Forks', category: 'suspension', year: 1988, rp: 200, cost: 280000, months: 9, prereqs: ['cartridge_fork'], description: 'Stiffer, lighter unsprung mass.', unlocks: 'USD fork' },
  { id: 'semi_active', name: 'Semi-Active Suspension', category: 'suspension', year: 2012, rp: 520, cost: 1000000, months: 14, prereqs: ['usd_fork', 'linkage', 'imu'], description: 'Damping adjusts itself a hundred times a second.', unlocks: 'Semi-active fork and shock' },
  // BRAKES
  { id: 'disc_brake', name: 'Disc Brake', category: 'brakes', year: 1968, rp: 80, cost: 100000, months: 6, prereqs: [], description: 'Hydraulic disc braking replaces fading drums.', unlocks: 'Single front disc, rear disc' },
  { id: 'twin_disc', name: 'Twin Discs', category: 'brakes', year: 1974, rp: 110, cost: 140000, months: 6, prereqs: ['disc_brake'], description: 'Two front discs for serious stopping power.', unlocks: 'Twin front disc' },
  { id: 'radial_caliper', name: 'Radial Calipers', category: 'brakes', year: 1998, rp: 240, cost: 380000, months: 8, prereqs: ['twin_disc'], description: 'Rigid radial mounting improves feel and power.', unlocks: 'Radial calipers' },
  { id: 'monoblock', name: 'Monoblock Calipers', category: 'brakes', year: 2006, rp: 320, cost: 520000, months: 9, prereqs: ['radial_caliper'], description: 'Machined from a single billet.', unlocks: 'Monoblock calipers' },
  { id: 'abs', name: 'ABS', category: 'brakes', year: 1988, rp: 260, cost: 420000, months: 10, prereqs: ['disc_brake', 'electronic_ignition'], description: 'Anti-lock braking makes every rider safer.', unlocks: 'ABS option; required in Europe after 2016' },
  { id: 'cornering_abs', name: 'Cornering ABS', category: 'brakes', year: 2014, rp: 540, cost: 1100000, months: 12, prereqs: ['abs', 'imu'], description: 'ABS that understands lean angle.', unlocks: 'Cornering ABS' },
  // ELECTRONICS
  { id: 'traction_control', name: 'Traction Control', category: 'electronics', year: 2008, rp: 420, cost: 760000, months: 12, prereqs: ['ride_by_wire'], description: 'Controls wheelspin electronically.', unlocks: 'Traction control electronics' },
  { id: 'riding_modes', name: 'Riding Modes', category: 'electronics', year: 2008, rp: 300, cost: 500000, months: 8, prereqs: ['ride_by_wire'], description: 'Rain, Road, Sport at the push of a button.', unlocks: 'Riding modes' },
  { id: 'imu', name: 'Inertial Measurement Unit', category: 'electronics', year: 2012, rp: 480, cost: 900000, months: 12, prereqs: ['traction_control'], description: 'A six-axis sensor that knows exactly what the bike is doing.', unlocks: 'IMU; enables cornering ABS, semi-active suspension' },
  { id: 'quickshifter', name: 'Quickshifter', category: 'electronics', year: 2010, rp: 260, cost: 420000, months: 7, prereqs: ['ride_by_wire'], description: 'Clutchless up and down shifts.', unlocks: 'Quickshifter' },
  { id: 'tft', name: 'TFT Dashboard', category: 'electronics', year: 2014, rp: 240, cost: 400000, months: 6, prereqs: ['efi'], description: 'Full colour display with connectivity.', unlocks: 'TFT dash and smartphone connectivity' },
  { id: 'cruise', name: 'Cruise Control', category: 'electronics', year: 1990, rp: 140, cost: 220000, months: 6, prereqs: ['electronic_ignition'], description: 'A tourer essential.', unlocks: 'Cruise control' },
  { id: 'led', name: 'LED Lighting', category: 'electronics', year: 2010, rp: 160, cost: 260000, months: 5, prereqs: [], description: 'Brighter, lighter, cooler.', unlocks: 'LED lighting and adaptive cornering lights' },
  { id: 'radar', name: 'Radar Rider Assist', category: 'electronics', year: 2021, rp: 700, cost: 1800000, months: 14, prereqs: ['imu', 'tft'], description: 'Adaptive cruise and blind-spot detection.', unlocks: 'Radar assist' },
  // AERO
  { id: 'half_fairing', name: 'Half Fairing', category: 'aero', year: 1970, rp: 60, cost: 80000, months: 5, prereqs: [], description: 'Wind protection for the rider\'s torso.', unlocks: 'Half fairing' },
  { id: 'full_fairing', name: 'Full Fairing', category: 'aero', year: 1980, rp: 140, cost: 200000, months: 8, prereqs: ['half_fairing'], description: 'Fully enclosed bodywork for top speed.', unlocks: 'Full fairing and touring fairing' },
  { id: 'wind_tunnel', name: 'Wind Tunnel Programme', category: 'aero', year: 1995, rp: 300, cost: 600000, months: 10, prereqs: ['full_fairing'], description: 'Measured drag reduction, better cooling flow.', unlocks: '-6% drag on all faired bikes' },
  { id: 'winglets', name: 'Aero Winglets', category: 'aero', year: 2016, rp: 460, cost: 1000000, months: 10, prereqs: ['wind_tunnel'], description: 'Downforce for stability at speed.', unlocks: 'Winglet fairing' },
  // MATERIALS
  { id: 'alloy_wheels', name: 'Cast Alloy Wheels', category: 'materials', year: 1972, rp: 90, cost: 120000, months: 6, prereqs: [], description: 'Lighter and stiffer than wire spokes.', unlocks: 'Cast alloy wheels' },
  { id: 'forged_wheels', name: 'Forged Wheels', category: 'materials', year: 1996, rp: 240, cost: 420000, months: 8, prereqs: ['alloy_wheels'], description: 'Half the unsprung weight.', unlocks: 'Forged alloy wheels' },
  { id: 'carbon', name: 'Carbon Fibre', category: 'materials', year: 1992, rp: 320, cost: 600000, months: 10, prereqs: ['alu_frame'], description: 'Composite bodywork and structural parts.', unlocks: 'Carbon frame material, carbon wheels (with forged)' },
  { id: 'radial_tires', name: 'Radial Tyres', category: 'materials', year: 1983, rp: 120, cost: 160000, months: 6, prereqs: [], description: 'Grip and stability transformed.', unlocks: 'Sport and track tyres' },
  // MANUFACTURING
  { id: 'assembly_line', name: 'Moving Assembly Line', category: 'manufacturing', year: 1960, rp: 50, cost: 80000, months: 6, prereqs: [], description: 'Workers stay put, bikes move.', unlocks: '+20% line capacity' },
  { id: 'quality_circles', name: 'Quality Circles', category: 'manufacturing', year: 1970, rp: 100, cost: 120000, months: 7, prereqs: ['assembly_line'], description: 'Workers own quality on the line.', unlocks: '-30% defect rate' },
  { id: 'robotics', name: 'Robotic Welding', category: 'manufacturing', year: 1982, rp: 220, cost: 400000, months: 10, prereqs: ['quality_circles'], description: 'Robots weld frames with perfect repeatability.', unlocks: 'Automation level 2, +25% capacity' },
  { id: 'lean', name: 'Lean Production', category: 'manufacturing', year: 1990, rp: 260, cost: 450000, months: 9, prereqs: ['robotics'], description: 'Just-in-time parts, zero waste.', unlocks: '-10% unit cost' },
  { id: 'digital_factory', name: 'Digital Factory', category: 'manufacturing', year: 2010, rp: 480, cost: 1200000, months: 12, prereqs: ['lean'], description: 'Sensors on every station, simulation of every change.', unlocks: 'Automation level 3, +30% capacity, -40% defects' },
  // ELECTRIC
  { id: 'ev_drivetrain', name: 'Electric Drivetrain', category: 'electric', year: 2006, rp: 500, cost: 1200000, months: 14, prereqs: ['ride_by_wire'], description: 'Motor, controller and battery pack as a system.', unlocks: 'Electric engine designer and Electric category' },
  { id: 'liion2', name: 'Improved Li-Ion Cells', category: 'electric', year: 2012, rp: 600, cost: 1500000, months: 12, prereqs: ['ev_drivetrain'], description: 'Density up 30%, cost down 25%.', unlocks: 'Gen 2 battery chemistry' },
  { id: 'fast_charge', name: 'DC Fast Charging', category: 'electric', year: 2014, rp: 400, cost: 900000, months: 8, prereqs: ['ev_drivetrain'], description: '20 to 80% in half an hour.', unlocks: '+15% EV appeal' },
  { id: 'mid_drive', name: 'Mid-Drive Motor', category: 'electric', year: 2013, rp: 450, cost: 1000000, months: 10, prereqs: ['ev_drivetrain'], description: 'A compact motor in the frame drives through a belt.', unlocks: 'Mid-drive motor type' },
  { id: 'liion3', name: 'High-Density Cells', category: 'electric', year: 2019, rp: 800, cost: 2200000, months: 14, prereqs: ['liion2'], description: 'Another 30% density and active thermal management.', unlocks: 'Gen 3 battery chemistry' },
  { id: 'dual_motor', name: 'Dual Motor', category: 'electric', year: 2022, rp: 700, cost: 2000000, months: 12, prereqs: ['mid_drive', 'imu'], description: 'Torque vectoring on two wheels.', unlocks: 'Dual motor type' },
  { id: 'solid_state', name: 'Solid-State Battery', category: 'electric', year: 2029, rp: 1500, cost: 5000000, months: 20, prereqs: ['liion3'], description: 'No liquid electrolyte, no fire risk, twice the density.', unlocks: 'Solid-state chemistry' },
  // RACING
  { id: 'race_dept', name: 'Racing Department', category: 'racing', year: 1960, rp: 60, cost: 100000, months: 6, prereqs: [], description: 'A dedicated team to prepare race machines.', unlocks: 'Enter club racing' },
  { id: 'race_engineering', name: 'Race Engineering', category: 'racing', year: 1975, rp: 200, cost: 300000, months: 9, prereqs: ['race_dept'], description: 'Data acquisition and lessons flowing back to the road bikes.', unlocks: 'National series; +5% hp on all engines' },
  { id: 'factory_team', name: 'Factory Race Team', category: 'racing', year: 1985, rp: 400, cost: 800000, months: 12, prereqs: ['race_engineering'], description: 'Full works effort with star riders.', unlocks: 'World series; racing wins boost reputation 2x' },
]

export const TECH_MAP = Object.fromEntries(TECHS.map((t) => [t.id, t])) as Record<string, TechDef>
