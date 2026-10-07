import { Bullets, Callout, Formula, P, Section, Stat, StatGrid, Sub, Table, money } from '../primitives'
import { REGIONS } from '@/lib/game/data/world'
import { COMPETITOR_SEEDS } from '@/lib/game/data/competitors'
import { regionMarketUnits } from '@/lib/game/sim/tick'
import { referenceBuild } from '../data'

export function Economy() {
  const ref = referenceBuild()
  return (
    <Section id="economy" number="10" title="Market & Game Economy" lede="The economy is a monthly market-share contest. Each region and category has a demand pool; every bike in that category — the player’s and the AI’s — earns a share proportional to its attraction. Attraction is where design, pricing, brand and freshness all meet.">
      <Sub title="Regions">
        <Table
          head={['Region', 'Base market (units/yr, 1960)', 'Growth / yr', 'Price sensitivity', 'EV adoption midpoint', 'Category preferences']}
          rows={REGIONS.map((r) => [
            <strong key={r.id}>{r.name}</strong>,
            r.baseMarket.toLocaleString(),
            `${(r.growth * 100).toFixed(1)}%`,
            r.priceSensitivity,
            r.evAdoptionYear,
            Object.entries(r.prefs)
              .map(([k, v]) => `${k} ×${v}`)
              .join(', '),
          ])}
        />
        <Table
          caption="Total addressable market by year (units per month, sum of regions, before category split)"
          head={['1960', '1980', '2000', '2020', '2040', '2060']}
          rows={[[1960, 1980, 2000, 2020, 2040, 2060].map((y) => Math.round(REGIONS.reduce((a, r) => a + regionMarketUnits(r.id, y), 0)).toLocaleString())]}
        />
        <P className="text-sm text-muted-foreground">Market growth compounds, so India &amp; South Asia (3.5%) overtakes East Asia as the largest market around 1975 and is roughly 1.8× its size by 2020. Price sensitivity is an exponent on the price factor; India punishes over-pricing 2.3× harder than North America.</P>
      </Sub>

      <Sub title="Demand per region × category">
        <Formula label="Monthly demand pool">{`regionUnits = baseMarket × (1 + growth)^(year − 1960) / 12 × event demand × difficulty (1.25 | 1 | 0.85)
demand = regionUnits × categoryShare(year) × regionPref(category)
electric: × evAdoption(region, year) × event evDemand
scooter : × fuelPrice when > 1      cruiser/touring: ÷ fuelPrice when > 1
evAdoption = clamp(0.08 + 0.92 / (1 + e^(−0.35 × (year − adoptionYear))), 0.05, 1)`}</Formula>
      </Sub>

      <Sub title="Fair price" intro="The anchor for everything: what the market thinks a bike of a given overall score is worth in a given year. It is shown in the designer as the suggested price.">
        <Formula label="Fair price">{`fairPrice = typicalPrice(category) × (0.35 + 1.3 × overall / 100) × (1 + 0.004 × (year − 1960))
→ a 50-overall cafe racer: $4,200 × 1.0 = $4,200 in 1960; $5,880 in 2060
→ a 90-overall sportbike: $11,000 × 1.52 = $16,720 in 1983 terms`}</Formula>
      </Sub>

      <Sub title="Attraction (player bike)">
        <Formula label="Attraction">{`priceFactor = (fairPrice / price)^(1.6 × regionPriceSensitivity)
brand       = (0.35 + reputation/100 + awareness[region]/100 × 0.6) × dealerReach(region)
review      = 0.7 + review.overall / 10 × 0.6
regulatory  = ABS mandate (EU, no ABS, non-scooter) 0.65 × emissions (non-EFI ICE) 0.85
freshness   = clamp(1.1 − 0.04 × modelAge, 0.6, 1.1)
luxury      = Luxury philosophy ? 1.15 : 1

attraction = e^((overall − 50) / 12) × priceFactor × luxury × brand × review × regulatory × freshness
share      = attraction / Σ attraction of all entrants in that region × category
sold       = min(floor(demand × share), inventory)`}</Formula>
        <Formula label="Attraction (AI bike)">{`attraction = e^((score − 50) / 12) × (fair / price)^(1.6 × sens) × (0.6 + reputation/100) × freshness`}</Formula>
        <Callout title="Reading the formula" tone="design">
          Twelve points of overall score double attraction. Pricing 10% under fair in Europe (sensitivity 0.9) gives ×1.16; in India (1.6) ×1.28. A brand-new company (reputation 12, awareness 12, one dealer) has brand ≈ 0.44 × 0.81 = 0.36 against an incumbent&apos;s 0.95–1.1 — the early game is about surviving that gap with price and review score until reputation catches up.
        </Callout>
      </Sub>

      <Sub title="Revenue, margin and the dealer">
        <StatGrid>
          <Stat label="Dealer margin" value="12%" hint="Deducted from every sale" />
          <Stat label="Dealer upkeep" value="$2,500 / mo" hint="Per dealership" />
          <Stat label="Dealer reach" value="0.7 + 0.11 × n" hint="Capped at 1.45 (≈7 dealers)" />
          <Stat label="Dealer cap" value="2 + 2 × level" hint="Per region" />
        </StatGrid>
        <Formula label="Dealership cost">{`cost = 45,000 × (1 + 0.3 × existingInRegion) × (1 + 0.02 × (year − 1960)) × region (NA/EU 1.2 · Asia 1.0 · India/LatAm 0.8)
awareness[region] drifts: × 0.985 per month, + 0.12 per dealer`}</Formula>
        <Table
          caption={`Worked example: ${ref.bike.name} (1960 reference build)`}
          head={['Line', 'Value']}
          rows={[
            ['Fair price', `$${ref.fair.toLocaleString()}`],
            ['Net to manufacturer (×0.88)', `$${Math.round(ref.fair * 0.88).toLocaleString()}`],
            ['Unit cost', `$${ref.bike.stats.unitCost.toLocaleString()}`],
            ['Gross profit per unit', `$${Math.round(ref.fair * 0.88 - ref.bike.stats.unitCost).toLocaleString()}`],
            ['Units to cover month-one fixed costs ($49k)', `${Math.ceil(49000 / (ref.fair * 0.88 - ref.bike.stats.unitCost))} units`],
            ['Development payback at 150 units/mo', `${Math.ceil((ref.engine.stats.devCost + ref.bike.stats.devCost) / ((ref.fair * 0.88 - ref.bike.stats.unitCost) * 150 - 49000))} months after launch`],
          ]}
        />
      </Sub>

      <Sub title="Marketing">
        <Formula label="Campaign effect per month">{`awareness[region] += budget / 20,000 × (1 + marketers × 0.08 × skill) × 3 / (1 + 0.015 × (year − 1960))
→ $20k/mo with 1 marketer in 1960 ≈ +3.2 awareness/month; same spend in 2020 ≈ +1.7`}</Formula>
        <P className="text-sm text-muted-foreground">One campaign per region at a time; starting a new one replaces it. Awareness is clamped 0–100 and decays 1.5% monthly, so marketing is a maintenance cost, not a one-off.</P>
      </Sub>

      <Sub title="Loans & cash">
        <StatGrid>
          <Stat label="Interest" value="0.75% / mo" hint="≈ 9.4% APR, compounding" />
          <Stat label="Auto-repayment" value="2% / mo" hint="Of outstanding balance" />
          <Stat label="Credit limit" value="$500k + $750k × level + 5% lifetime revenue" />
          <Stat label="Emergency line" value="cash < −$200k" hint="Loan at 110%, reputation −2" />
        </StatGrid>
      </Sub>

      <Sub title="Warranty">
        <Formula label="Monthly warranty cost">{`relPenalty = clamp((85 − reliability) / 40, 0.1, 2)
warranty   = Σ sales × unitCost × defectRate × relPenalty
→ 500 sales of a $2,000-cost, 60-reliability bike at the 6% starting defect rate ≈ $37,500/month`}</Formula>
      </Sub>

      <Sub title="Reputation">
        <Formula label="Reputation target (recomputed monthly)">{`avgReview = sales-weighted critic score of bikes that sold this month
target = clamp(avgReview × 8 − 10 + marketShare × 150 + avgAwareness × 0.15 + awards × 1.5 + raceWins × 0.4, 5, 100)
       (no sales this month → target = max(5, reputation − 10))
reputation += (target − reputation) × 0.035 + event boost
reliabilityRep eases 3%/month toward the mean reliability of bikes in production`}</Formula>
        <Bullets
          items={[
            <>A company selling only 7.0-reviewed bikes with 5% share and 30 awareness targets ≈ 58 reputation; one with 8.5 reviews and 20% share targets ≈ 92.</>,
            <>Reputation feeds back into brand attraction, company level thresholds and the Rating screen leaderboard.</>,
          ]}
        />
      </Sub>

      <Sub title="AI competitors" intro="Six manufacturers with fixed personalities. They do not simulate factories; each carries a lineup of scored, priced models that refresh over time.">
        <Table
          head={['Company', 'Philosophy', 'Aggression', 'Categories', 'Model names']}
          rows={COMPETITOR_SEEDS.map((c) => [
            <span key={c.id} className="flex items-center gap-2">
              <span className="size-3 rounded-full" style={{ backgroundColor: c.color }} aria-hidden />
              <strong>{c.name}</strong>
            </span>,
            c.philosophy,
            c.aggression,
            c.categories.join(', '),
            c.modelNames.join(', '),
          ])}
        />
        <Formula label="AI model generation">{`baseScore(year) = 48 + 0.55 × (year − 1960)          → 48 in 1960, 81 in 2020
score = min(96, baseScore + philosophyScore + techLevel ± 5)
   philosophyScore: performance +5 · reliability +3 · luxury +4 · affordable −4 · innovation +6 · adventure +2
price = fairPrice(category, score, year) × philosophyPrice × (0.95–1.05)
   philosophyPrice: performance 1.1 · reliability 1.0 · luxury 1.35 · affordable 0.78 · innovation 1.15 · adventure 1.05
techLevel grows 0.01/month (×1.4 for innovation); starts −4 / 0 / +4 by difficulty`}</Formula>
        <Bullets
          items={[
            <><strong>Launch cadence:</strong> 25%/month chance to enter a new category; otherwise 1.5%/month once a model is 2 years old, 6% at 4 years, scaled by aggression and ×1.8 if the player holds &gt;30% of the category.</>,
            <><strong>Price war:</strong> if the player holds &gt;35% of a category, each AI has 8% × aggression chance per month to cut that category 7%.</>,
            <><strong>Reputation</strong> random-walks ±0.3 and drifts with market share, clamped 10–95.</>,
            <>Electric entry: innovation brands from 2008, others from 2013.</>,
          ]}
        />
      </Sub>

      <Sub title="Economic balance targets">
        <Table
          head={['Milestone', 'Target year (Normal)', 'Signal']}
          rows={[
            ['First bike on sale', '1961', 'Tutorial complete, cash ≈ $300–400k'],
            ['Break-even month', '1962', 'First positive MonthRecord.profit'],
            ['Level 2 — Small Manufacturer', '1964–66', '3,000 lifetime units, rep 20'],
            ['Level 4 — National', '~1980', '50,000 units, rep 40, 4 lines'],
            ['First electric model', '2012–2018', 'Depends on Ride-by-Wire → EV Drivetrain chain'],
            ['Level 7 — Industry Leader', '2030+', '1M units, rep 72'],
            ['Lifetime $1B revenue', '2040s', 'Achievement: Billion in Revenue'],
          ]}
        />
        <Callout title="Tuning levers" tone="design">
          If early game is too hard: raise starting cash, lower LINE_BASE_CAPACITY (less overproduction), or lift reputation&apos;s 0.35 floor in brand. If late game is too easy: shorten the 0.6 freshness floor, raise AI aggression, or scale typicalPrice growth below 0.4%/yr. All constants live in <code>lib/game/sim/tick.ts</code>, <code>bike.ts</code> and <code>data/world.ts</code>.
        </Callout>
        <P className="text-sm text-muted-foreground">Money figures in this document use the game&apos;s formatting: {money(1234567)} style, no real-world inflation beyond the 0.4%/yr price scale and 2%/yr upkeep inflation.</P>
      </Sub>
    </Section>
  )
}
