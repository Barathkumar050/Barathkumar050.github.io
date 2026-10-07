import { Bullets, Callout, CurveChart, Figure, Formula, P, PartGrid, Section, Sub, Table } from '../primitives'
import {
  ABS_OPTIONS,
  ELECTRONICS,
  EXHAUSTS,
  FAIRINGS,
  FORKS,
  FRAMES,
  FRAME_MATERIALS,
  FRONT_BRAKES,
  GEARBOXES,
  PAINT_COLORS,
  QUALITY_TIERS,
  SHOCKS,
  TIRES,
  WHEELS,
} from '@/lib/game/data/parts'
import { CATEGORIES, CUSTOMER_GROUPS } from '@/lib/game/data/world'
import { BUILD_STAGES } from '@/lib/game/spec'
import { imageIn, noImage, techName } from '../data'

const WEIGHT_KEYS = ['performance', 'handling', 'comfort', 'reliability', 'economy', 'style', 'tech', 'safety'] as const

export function Categories() {
  return (
    <Section id="categories" number="06" title="Motorcycle Categories" lede="Nine categories, each with its own customer group, stat weighting, typical price and a demand curve across the century. The category decides what “good” means for a bike and how large the pie is.">
      <div className="grid gap-6 md:grid-cols-2">
        {CATEGORIES.map((c) => (
          <article key={c.id} className="break-inside-avoid flex flex-col overflow-hidden rounded-lg border border-border bg-card">
            <div className="aspect-[16/9] bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt={`${c.name} category art`} className="h-full w-full object-cover" loading="lazy" />
            </div>
            <div className="flex flex-col gap-3 p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl">{c.name}</h3>
                <span className="font-mono text-xs text-muted-foreground">
                  unlock {c.unlockYear}
                  {c.requiresTech ? ` · ${techName(c.requiresTech)}` : ''}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{c.description}</p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                <dt className="text-muted-foreground">Customer</dt>
                <dd>{CUSTOMER_GROUPS[c.customer].name}</dd>
                <dt className="text-muted-foreground">Typical price (1960)</dt>
                <dd className="font-mono">${c.typicalPrice.toLocaleString()}</dd>
              </dl>
              <div>
                <p className="mb-1 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">Share of market by year</p>
                <CurveChart curve={c.demandCurve} max={0.5} label={`${c.name} demand curve`} />
              </div>
              <div>
                <p className="mb-1 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">Stat weights</p>
                <div className="grid grid-cols-4 gap-1 text-[11px]">
                  {WEIGHT_KEYS.map((k) => (
                    <div key={k} className="flex items-center justify-between rounded bg-muted px-2 py-1">
                      <span className="capitalize">{k}</span>
                      <span className="font-mono">{c.weights[k].toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Sub title="Customer groups" intro="Appeal is computed per group with its own weighting, shown in the designer so the player can see who a bike is for.">
        <Table
          head={['Group', 'Cares about', 'Perf', 'Hand', 'Comf', 'Rel', 'Econ', 'Style', 'Tech', 'Safe']}
          rows={[
            ['Commuters', CUSTOMER_GROUPS.commuter.cares, 0.3, 0.6, 1.0, 1.5, 1.7, 0.7, 0.4, 0.8],
            ['Enthusiasts', CUSTOMER_GROUPS.enthusiast.cares, 1.8, 1.6, 0.3, 0.7, 0.3, 1.3, 1.0, 0.5],
            ['Tourers', CUSTOMER_GROUPS.tourer.cares, 0.7, 0.6, 1.8, 1.3, 0.8, 0.7, 1.2, 1.2],
            ['Cruiser riders', CUSTOMER_GROUPS.cruiser.cares, 0.7, 0.3, 1.3, 1.1, 0.5, 1.7, 0.4, 0.6],
            ['Adventurers', CUSTOMER_GROUPS.adventurer.cares, 0.9, 1.1, 1.2, 1.5, 0.9, 0.8, 1.0, 1.0],
            ['Eco-conscious', CUSTOMER_GROUPS.eco.cares, 0.9, 0.8, 0.9, 1.0, 1.9, 1.0, 1.5, 1.0],
          ]}
        />
      </Sub>

      <Sub title="Category base offsets" intro="Each category shifts the chassis baseline before parts are applied.">
        <Table
          head={['Category', 'Weight', 'Cost', 'Handling', 'Comfort', 'Style', 'Style-fit rule']}
          rows={[
            ['Scooter', '−22 kg', '+$250', '−5', '+6', '−4', '+6 safety; frontal area 0.65 m²'],
            ['Cafe Racer', '−6 kg', '+$420', '+4', '−8', '+8', 'Wire wheels +6, pressed steel −4'],
            ['Cruiser', '+38 kg', '+$700', '−14', '+10', '+6', 'Wire wheels +6, pressed steel −4; Cd +0.08'],
            ['Dual Sport', '−18 kg', '+$380', '+6', '−4', '−2', 'Knobby tyres +4 else −3; Cd +0.05'],
            ['Naked', '0', '+$520', '+4', '+2', '+2', 'No fairing +4 else −4'],
            ['Touring', '+55 kg', '+$1,600', '−12', '+20', '0', 'Touring fairing +8 else −8'],
            ['Sportbike', '−4 kg', '+$900', '+10', '−16', '+6', 'Full/winglet fairing +8 else −10'],
            ['Adventure', '+28 kg', '+$1,300', '−2', '+12', '+2', 'Knobby tyres +4 else −3; Cd +0.05'],
            ['Electric', '0', '+$800', '0', '+4', '+4', '—'],
          ]}
        />
      </Sub>
    </Section>
  )
}

export function BikeDesign() {
  return (
    <Section id="bike" number="07" title="Bike Design System & Parts Catalogue" lede="A bike is an engine plus twelve part decisions, a quality tier and a paint job. The designer shows the bike assembling in 2D and 3D while the stat panel updates live.">
      <Sub title="Assembly order" intro="Both the 2D sprite and the 3D stage build the bike in these nine stages; the title-screen showcase plays the same sequence.">
        <ol className="flex flex-wrap gap-2">
          {BUILD_STAGES.map((s, i) => (
            <li key={s} className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs">
              {i + 1}. {s}
            </li>
          ))}
        </ol>
      </Sub>

      <Sub id="frames" title="Frames (chassis)" intro="Stiffness is the frame’s main contribution to handling: handling gains 0.25 points per stiffness point.">
        <PartGrid parts={FRAMES} imageFor={imageIn('frames')} techName={techName} cols={4} />
      </Sub>

      <Sub title="Frame materials">
        <PartGrid parts={FRAME_MATERIALS} imageFor={noImage} techName={techName} cols={3} />
      </Sub>

      <Sub id="suspension" title="Front suspension (forks)">
        <PartGrid parts={FORKS} imageFor={imageIn('forks')} techName={techName} cols={4} />
      </Sub>

      <Sub title="Rear suspension (shocks)">
        <PartGrid parts={SHOCKS} imageFor={imageIn('shocks')} techName={techName} cols={4} />
      </Sub>

      <Sub id="brakes" title="Front brakes" intro="Braking score = Σ braking mods − (weight − 180) × 0.08 + 4 if a rear disc is fitted. A rear disc is a checkbox unlocked with Disc Brake.">
        <PartGrid parts={FRONT_BRAKES} imageFor={imageIn('brakes')} techName={techName} cols={3} />
      </Sub>

      <Sub title="ABS">
        <PartGrid parts={ABS_OPTIONS} imageFor={noImage} techName={techName} cols={3} />
        <Callout title="Regulatory hook" tone="warn">
          After the <strong>ABS Mandate</strong> event (Europe, 2016+), any non-scooter without ABS loses 35% of its European attraction. After <strong>Emissions Regulations</strong> (1998+) with the compliance choice taken, any non-EFI combustion bike loses 15% attraction everywhere.
        </Callout>
      </Sub>

      <Sub id="wheels" title="Wheels">
        <PartGrid parts={WHEELS} imageFor={imageIn('wheels')} techName={techName} cols={3} />
      </Sub>

      <Sub title="Tyres">
        <PartGrid parts={TIRES} imageFor={imageIn('tires')} techName={techName} cols={3} />
        <P className="text-sm text-muted-foreground">Tyres also scale acceleration time: Track ×0.93, Sport ×0.96, Commuter ×1.05.</P>
      </Sub>

      <Sub id="fairings" title="Bodywork (fairings)" intro="The fairing sets the drag coefficient used in the top-speed formula. The Wind Tunnel technology multiplies Cd by 0.94 on any faired bike.">
        <PartGrid parts={FAIRINGS} imageFor={imageIn('fairings')} techName={techName} cols={3} />
      </Sub>

      <Sub id="exhausts" title="Exhausts" intro="Exhausts change power, weight and style — and they physically shape the engine sound: gain, low-pass cutoff (Hz), bass boost and playback rate applied to the layout’s recorded sample.">
        <PartGrid parts={EXHAUSTS} imageFor={imageIn('exhausts')} techName={techName} cols={4} />
        <Table
          caption="Exhaust audio shaping"
          head={['Exhaust', 'Gain', 'Low-pass (Hz)', 'Bass (dB)', 'Rate']}
          rows={EXHAUSTS.map((e) => [e.name, e.sound.gain, e.sound.lowpass.toLocaleString(), `+${e.sound.bass}`, `×${e.sound.rate}`])}
        />
      </Sub>

      <Sub title="Gearboxes">
        <PartGrid parts={GEARBOXES} imageFor={noImage} techName={techName} cols={3} />
        <P className="text-sm text-muted-foreground">CVT caps top speed at 140 km/h. Single-speed is only valid with an electric drivetrain.</P>
      </Sub>

      <Sub id="electronics" title="Electronics (multi-select)">
        <PartGrid parts={ELECTRONICS} imageFor={noImage} techName={techName} cols={4} />
      </Sub>

      <Sub title="Quality tier" intro="A single slider that scales the whole bill of materials and nudges reliability, style and comfort.">
        <Table
          head={['Tier', 'Name', 'Cost multiplier', 'Reliability', 'Style', 'Comfort', 'Dev cost delta']}
          rows={QUALITY_TIERS.map((q) => [q.level, <strong key={q.level}>{q.name}</strong>, `×${q.costMult}`, q.reliability, q.style, q.comfort, `${(q.level - 2) * 20 >= 0 ? '+' : ''}$${(q.level - 2) * 20}k`])}
        />
        <P className="text-sm text-muted-foreground">Luxury and Bespoke add 4 kg of trim.</P>
      </Sub>

      <Sub title="Paint & finish">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {PAINT_COLORS.map((c) => (
            <div key={c.hex} className="break-inside-avoid flex items-center gap-2 rounded-md border border-border bg-card p-2">
              <span className="size-7 shrink-0 rounded-full border border-border" style={{ backgroundColor: c.hex }} aria-hidden />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium">{c.name}</p>
                <p className="font-mono text-[10px] text-muted-foreground">{c.hex}</p>
              </div>
            </div>
          ))}
        </div>
        <Table
          head={['Finish', 'Style bonus', 'Render treatment']}
          rows={[
            ['Gloss', '0', 'Standard specular'],
            ['Matte', '+2', 'Low roughness, no highlight'],
            ['Satin', '+3', 'Soft highlight'],
            ['Metallic', '+3', 'Flake highlight band'],
            ['Chrome', '+5', 'Mirror highlight; unlocks the Chrome Dreams achievement'],
          ]}
        />
        <P className="text-sm text-muted-foreground">A separate accent colour is applied to stripes, seat piping and wheel rims. Paint has no cost or stat effect beyond finish.</P>
      </Sub>

      <Sub title="Bike calculator" intro="lib/game/sim/bike.ts. Σ denotes the sum of a modifier across all fitted parts.">
        <div className="grid gap-4 md:grid-cols-2">
          <Formula label="Weight & power">{`weight = engine kg + 62 + category offset + Σ part kg + (quality ≥ 4 ? 4 : 0)
hp = engine hp × (1 + gearbox power + exhaust power [ICE only])`}</Formula>
          <Formula label="Acceleration 0–100 km/h (s)">{`pw = hp / (weight + 80 kg rider)
accel = clamp(2.1 / pw^0.85 × tyre factor × (EV ? 0.9 : 1), 2.4, 30)`}</Formula>
          <Formula label="Top speed (km/h)">{`Cd = fairing Cd (× 0.94 with Wind Tunnel) + cruiser 0.08 | adv/offroad 0.05
A  = scooter 0.65 m² | else 0.75 m²
v  = (hp × 745.7 × 0.9 / (0.5 × 1.2 × Cd × A))^(1/3) × 3.6
CVT cap 140 · EV cap 110 + 1.1 × kW · clamp 50–340`}</Formula>
          <Formula label="Handling / Comfort / Braking">{`handling = clamp(34 + stiffness × 0.25 + Σhand + cat − (weight − 170) × 0.15 + boxer 3 − EV 2, 5, 100)
comfort  = clamp(38 + Σcomf + cat + engine smoothness × 0.18 + quality + EV 6, 5, 100)
braking  = clamp(Σbrake − (weight − 180) × 0.08 + rear disc 4, 5, 100)`}</Formula>
          <Formula label="Reliability / Safety / Tech">{`reliability = clamp(engine rel × 0.55 + 20 + Σrel + quality + Quality Circles 3 + Reliability philo 5, 15, 98)
safety = clamp(18 + braking × 0.32 + Σsafety + touring fairing 4 + scooter 6, 5, 100)
tech   = clamp(Σtech + EFI 8 | RbW 14 + VVT 6 + EV 24 + liquid 3 + Innovation 6, 0, 100)`}</Formula>
          <Formula label="Style">{`designerBonus = min(14, designers × 1.2 × skill)
style = clamp(46 + Σstyle + cat + quality + designerBonus + style-fit + finish + V 3 + triple 2, 5, 100)`}</Formula>
          <Formula label="Economy & range">{`weightFactor = 1 − (weight − 180) × 0.0012
ICE: km/L = engine economy × (1 + Σecon) × weightFactor ; range = km/L × 16 L
EV : Wh/km from engine ; range = engine range × weightFactor
economyScore = ICE (km/L − 10) × 2.2 | EV range / 4`}</Formula>
          <Formula label="Overall & appeal">{`performanceScore = clamp((topSpeed − 40) × 0.32 + (20 − accel) × 2, 0, 100)
overall = Σ(category weight × stat) / Σ weights      (0–100)
appeal[group] = Σ(group weight × stat) / Σ weights   (× 1.12 adventurer w/ Adventure, × 1.1 commuter w/ Affordable)`}</Formula>
          <Formula label="Cost & development">{`unitCost = (engine cost + 420 + cat cost + Σpart cost + typicalPrice × 0.2)
           × quality mult × (Lean ? 0.9 : 1) × (Affordable 0.94 | Luxury 1.05)
devCost  = 40,000 + unitCost × 15 + researchedParts × 12,000 + (quality − 2) × 20,000
devMonths = max(2, (4 + researchedParts × 0.35)
            / ((1 + eng × 0.03 × skill + designers × 0.02) × (1 + (R&D − 1) × 0.12)))`}</Formula>
        </div>
      </Sub>

      <Sub title="Model lifecycle">
        <Table
          head={['Status', 'Meaning', 'Transitions']}
          rows={[
            ['developing', 'Dev cost paid; counting down devMonths (blocked until the engine is ready)', '→ ready when devMonthsLeft ≤ 0; review generated'],
            ['ready', 'Prototype reviewed; price can be set', '→ production via Factory line; → retired'],
            ['production', 'Assigned to ≥1 line; inventory accumulates and sells', '→ ready when unassigned from all lines; → retired'],
            ['retired', 'Frees a model slot; keeps sales history', 'Terminal'],
          ]}
        />
        <Bullets
          items={[
            <><strong>Facelift</strong> re-opens the designer on an existing model with generation + 1 and a fresh launch year (resets the freshness penalty).</>,
            <><strong>Trim</strong> clones a model as a sibling for a different price point (e.g. Budget and Premium versions sharing an engine).</>,
            <>Default model names are generated per category (e.g. Clubman 250, Razor 1000, Volt 300) and are editable.</>,
          ]}
        />
      </Sub>
    </Section>
  )
}
