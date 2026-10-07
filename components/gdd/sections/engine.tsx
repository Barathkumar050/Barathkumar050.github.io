import { Bullets, Callout, Figure, Formula, P, PartGrid, Section, Sub, Table } from '../primitives'
import { BATTERY_CHEMS, BATTERY_SPECS, CAM_TYPES, COOLING, ENGINE_LAYOUTS, ENGINE_MATERIALS, FUEL_SYSTEMS, IGNITIONS, MOTOR_TYPES, TUNES } from '@/lib/game/data/parts'
import { imageIn, noImage, sameImage, techName } from '../data'

export function EngineDesign() {
  return (
    <Section id="engine" number="05" title="Engine Design System" lede="Engines are designed independently of bikes and can be shared across models and generations. An engine has a layout, geometry, and six part slots; the calculator turns those into horsepower, torque, weight, reliability, economy, emissions, noise, smoothness, cost and development time.">
      <Sub title="Designer flow">
        <Bullets
          items={[
            <>Choose <strong>ICE</strong> or <strong>Electric</strong> (electric requires the Electric Drivetrain technology).</>,
            <>Pick a <strong>layout</strong>; it fixes the allowed cylinder counts (Single 1 · Parallel 2 · V 2/4 · Boxer 2 · Inline Triple 3 · Inline 4/6).</>,
            <>Set <strong>bore</strong>, <strong>stroke</strong> and <strong>compression ratio</strong>. Displacement is computed live.</>,
            <>Pick 2 or 4 <strong>valves</strong> per cylinder, then cam, cooling, fuel system, ignition, casting material and tune.</>,
            <>The live dyno chart shows torque and power from 1,000 rpm to redline (peak × 1.12). Pressing Develop deducts the dev cost and starts the programme.</>,
          ]}
        />
        <div className="grid gap-4 sm:grid-cols-3 md:grid-cols-6">
          {['block', 'piston', 'crank', 'cam', 'carb', 'radiator'].map((id) => (
            <Figure key={id} src={`/parts/internals/${id}.webp`} alt={`${id} internal component asset`} ratio="aspect-square" caption={id} />
          ))}
        </div>
      </Sub>

      <Sub title="Engine layouts" intro="The layout is the engine’s character. Each layout has a recorded audio sample that plays in the designer and on the bike detail screen.">
        <PartGrid parts={ENGINE_LAYOUTS} imageFor={imageIn('engines', { inline3: 'inline' })} techName={techName} cols={3} />
        <Callout title="Cylinder-count variants">
          V and Inline layouts unlock extra cylinder counts via research: <strong>V-Four</strong> (1982) allows a 4-cylinder V and <strong>Inline Six</strong> (1978) allows a 6-cylinder inline. Each extra cylinder adds +6% specific output, +2.5 kg, +$120 unit cost and +$15k development cost, and smooths the engine by +6.
        </Callout>
      </Sub>

      <Sub title="Valvetrain (cam type)">
        <PartGrid parts={CAM_TYPES} imageFor={sameImage('/parts/internals/cam.webp')} techName={techName} cols={4} />
        <Table
          caption="Mean piston speed used for peak rpm"
          head={['Cam', 'Base piston speed (m/s)', 'Performance tune', 'Economy tune', '4-valve head']}
          rows={[
            ['Pushrod OHV', '14', '+2.5', '−2.5', '+1'],
            ['SOHC', '17', '+2.5', '−2.5', '+1'],
            ['DOHC', '20', '+2.5', '−2.5', '+1'],
            ['VVT', '21', '+2.5', '−2.5', '+1'],
          ]}
        />
      </Sub>

      <Sub title="Cooling">
        <PartGrid parts={COOLING} imageFor={sameImage('/parts/internals/radiator.webp')} techName={techName} cols={3} />
      </Sub>

      <Sub title="Fuel system">
        <PartGrid parts={FUEL_SYSTEMS} imageFor={sameImage('/parts/internals/carb.webp')} techName={techName} cols={4} />
      </Sub>

      <Sub title="Ignition">
        <PartGrid parts={IGNITIONS} imageFor={noImage} techName={techName} cols={3} />
      </Sub>

      <Sub title="Casting material">
        <PartGrid parts={ENGINE_MATERIALS} imageFor={sameImage('/parts/internals/block.webp')} techName={techName} cols={3} />
      </Sub>

      <Sub title="Tune">
        <PartGrid parts={TUNES} imageFor={sameImage('/parts/internals/crank.webp')} techName={techName} cols={3} />
      </Sub>

      <Sub title="ICE calculator" intro="All formulas below are the shipped implementation in lib/game/sim/engine.ts. Part modifiers multiply (power, economy) or add (reliability, smoothness).">
        <div className="grid gap-4 md:grid-cols-2">
          <Formula label="Displacement">{`cc = π/4 × bore² × stroke × cylinders / 1000`}</Formula>
          <Formula label="Specific output">{`hp/L = 44 × Πpower-mods × (1 + (CR − 8) × 0.035)
       × clamp(1 + (bore/stroke − 1) × 0.5, 0.75, 1.35)
       × (1 + (cyl − 1) × 0.06) × (4-valve ? 1.12 : 1)
       × (Race Engineering ? 1.05 : 1) × (Performance philosophy ? 1.08 : 1)
hp   = cc/1000 × hp/L`}</Formula>
          <Formula label="Peak rpm & torque">{`pistonSpeed = base(cam) + tune ± 2.5 + (4-valve ? 1 : 0)
peakRpm = round100(pistonSpeed × 60 × 1000 / (2 × stroke))
torque (Nm) = hp × 7121 / peakRpm × 1.18`}</Formula>
          <Formula label="Weight">{`kg = 16 + cc × 0.072 + cyl × 2.5 + Σ part weights`}</Formula>
          <Formula label="Reliability">{`stress = (hp/L − 80) × 0.12 + (CR − 9) × 2.5
engineerBonus = min(10, engineers × 0.4 × skill)
philo = Reliability +10 | Performance −5
reliability = clamp(68 + Σrel-mods − stress + engineerBonus + philo, 20, 98)`}</Formula>
          <Formula label="Economy (km/L), emissions, noise, smoothness">{`economy = 28 × (0.5 / (cc/1000))^0.45 × (1 + Σecon-mods) × CR term
emissions = clamp(72 + cc/60 − EFI 28 − ECU 8 − liquid 6 − VVT 6, 5, 100)
noise = clamp(58 + hp × 0.14 − liquid 6 + perf tune 6, 40, 100)
smoothness = clamp(48 + cyl × 6 + Σsmooth-mods, 10, 100)`}</Formula>
          <Formula label="Cost & development">{`unitCost = (180 + cc × 1.1 + cyl × 120 + Σpart cost + hp × 3) × (Affordable ? 0.92 : 1)
devCost  = 40,000 + cc × 60 + cyl × 15,000 + Σpart cost × 25 + researchedParts × 12,000
devMonths = max(2, (3 + cyl × 0.5 + researchedParts × 0.4)
            / ((1 + engineers × 0.04 × skill) × (1 + (R&D level − 1) × 0.12)))`}</Formula>
          <Formula label="Character label">{`hp/L > 130 → "Screaming high-revver"
torque/hp > 1.1 → "Torque monster"
economy > 40 → "Frugal workhorse"
smoothness > 75 → "Silky smooth"
else → "Honest all-rounder"`}</Formula>
        </div>
        <Callout title="Design intent" tone="design">
          The two tension knobs are compression and bore/stroke ratio. Both raise power for free in cost terms but push stress, and stress is the only thing that pulls reliability below the mid-60s early on. A 1960 player who copies real-world numbers (CR 8–9, square bore/stroke) gets a 70-ish reliability engine; one who chases 12:1 and a 1.3 ratio gets 120 hp/L and a warranty bill.
        </Callout>
      </Sub>

      <Sub title="Electric drivetrain" intro="Unlocked by Electric Drivetrain (2006). The designer swaps geometry for motor power (kW), battery capacity (kWh), chemistry and motor type.">
        <PartGrid parts={MOTOR_TYPES} imageFor={noImage} techName={techName} cols={3} />
        <Table
          caption="Battery chemistries"
          head={['Chemistry', 'Unlock', 'Wh/kg', '$/kWh', 'Base reliability']}
          rows={BATTERY_CHEMS.map((c) => {
            const s = BATTERY_SPECS[c.id]
            return [<strong key={c.id}>{c.name}</strong>, techName(c.tech) ?? '—', s.whPerKg, `$${s.costPerKwh}`, s.reliability]
          })}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Formula label="Electric calculator">{`kW   = motorKw × (1 + motor power mod)
hp   = kW × 1.341      torque = kW × 3.1 Nm     peak rpm fixed 9,000
batteryKg = kWh × 1000 / Wh/kg
weight = motorKw × 0.42 + 10 + batteryKg + motor weight
Wh/km  = 42 + motorKw × 0.32 + batteryKg × 0.1
range (km) = kWh × 1000 / Wh/km   (× bike weight factor)
reliability = clamp(chem + min(8, eng × 0.3 × skill) + Reliability 6 − (kW > 120 ? 6 : 0), 30, 97)
unitCost = motorKw × 26 + kWh × $/kWh + 450 + motor cost
devCost  = 120,000 + motorKw × 1,500 + kWh × 6,000 + motor cost × 40
devMonths = max(3, (5 + kWh × 0.15) / (1 + eng × 0.04 × skill))
emissions 0 · noise 30 · smoothness 95`}</Formula>
          <div className="flex flex-col gap-4">
            <Figure src="/bikes/electric.webp" alt="Electric category art" ratio="aspect-[4/3]" caption="Electric bikes get +24 tech score, +6 comfort, ×0.9 acceleration time and a top-speed cap of 110 + 1.1 × kW km/h." />
            <P className="text-sm text-muted-foreground">Character: &gt;100 kW “Silent rocket”, &gt;15 kWh “Long-range cruiser”, otherwise “Urban electric”.</P>
          </div>
        </div>
      </Sub>
    </Section>
  )
}
