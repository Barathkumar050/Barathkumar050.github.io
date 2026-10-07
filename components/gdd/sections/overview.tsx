import { Bullets, Callout, Figure, P, Section, Stat, StatGrid, Sub, Table, money } from '../primitives'
import { COMPANY_LEVELS, COUNTRIES, PHILOSOPHIES, REGIONS } from '@/lib/game/data/world'
import { COMPETITOR_SEEDS } from '@/lib/game/data/competitors'
import { ACHIEVEMENTS } from '@/lib/game/data/achievements'
import { UNIQUE_TECHS, referenceBuild, startingBurn } from '../data'
import { START_YEAR } from '@/lib/game/sim/tick'

export function Overview() {
  return (
    <Section id="overview" number="01" title="Vision & Overview" lede="Bike Company Tycoon is a business-simulation and engineering-design game. The player founds a motorcycle manufacturer in January 1960 and steers it through a century of technology, markets and rivals — designing every engine and every bike part by part.">
      <StatGrid>
        <Stat label="Genre" value="Tycoon / Sim" hint="Single-player, turn-paced (monthly tick)" />
        <Stat label="Timeline" value={`${START_YEAR} → 2060+`} hint="Open-ended; achievement at 2060" />
        <Stat label="Platforms" value="Web · PWA · Android" hint="Next.js build, installable, APK wrapper" />
        <Stat label="Session" value="10–40 min" hint="Pause-anywhere, autosave every month" />
      </StatGrid>

      <Sub title="High concept">
        <P>
          <strong>Design it. Build it. Sell it.</strong> Every motorcycle in the game is assembled from a real parts catalogue — bore and stroke, cam type, frame architecture, fork design, brake calipers, tyres, fairing, exhaust and electronics — and every choice has a cost, a weight and a measurable effect on the bike&apos;s stats. The market then judges the result against six AI manufacturers across five world regions whose tastes shift decade by decade.
        </P>
      </Sub>

      <div className="grid gap-6 md:grid-cols-3">
        <Figure src="/art/hero.webp" alt="Key art: a motorcycle under workshop lights" caption="Key art. The game opens in a 1960 workshop." />
        <Figure src="/art/factory.webp" alt="Factory key art with production lines" caption="Factory art used on the production screens." />
        <Figure src="/art/race.webp" alt="Racing key art" caption="Racing art for the four championship series." />
      </div>

      <Sub title="Design pillars">
        <div className="grid gap-4 md:grid-cols-2">
          <Callout title="Pillar 1 — Engineering is the gameplay" tone="design">
            Stats are not abstract sliders. Horsepower derives from displacement, compression and valvetrain; top speed from power, drag and frontal area; handling from frame stiffness and mass. Players learn real motorcycle engineering by playing.
          </Callout>
          <Callout title="Pillar 2 — A living century" tone="design">
            Technology, categories and regional demand are era-gated. Scooters dominate 1960, sportbikes peak in 1998, adventure bikes rise after 2005 and electric overtakes everything by 2050. Oil crises, ABS mandates and the 2008 crash arrive as decision events.
          </Callout>
          <Callout title="Pillar 3 — Honest economics" tone="design">
            Revenue = units × price × (1 − 12% dealer margin). Costs are salaries, upkeep, COGS, marketing, interest, warranty and racing. There is no magic currency: a bad bike at the wrong price loses money, visibly, in the Finance screen.
          </Callout>
          <Callout title="Pillar 4 — The bike on screen is the bike you built" tone="design">
            The 2D and 3D designers assemble the exact spec in nine stages (engine → exhaust → chassis → suspension → brakes → wheels → body → electronics → paint). Engine audio is the recorded sample of the chosen layout, shaped by the chosen exhaust.
          </Callout>
        </div>
      </Sub>

      <Sub title="Target audience">
        <Bullets
          items={[
            <><strong>Core:</strong> fans of Car Company Tycoon, Automation, Game Dev Tycoon and Motorsport Manager — players who enjoy spreadsheets with a soul.</>,
            <><strong>Secondary:</strong> motorcycle enthusiasts who want to “build the bike they would buy”, aged 18–45, mobile-first.</>,
            <><strong>Tertiary:</strong> casual idle/tycoon players drawn by the fast monthly tick and short session loop.</>,
          ]}
        />
      </Sub>

      <Sub title="Content inventory (this build)">
        <Table
          head={['System', 'Count', 'Notes']}
          rows={[
            ['Bike categories', '9', 'Scooter → Electric, era-unlocked 1960–2008'],
            ['Engine layouts', '6 (+ V4, Inline-6 cylinder variants)', 'Single, Parallel Twin, V, Boxer, Inline Triple, Inline Four'],
            ['Electric drivetrains', '3 motors × 4 chemistries', 'Hub / Mid-drive / Dual; Li-Ion gen 1–3, Solid-state'],
            ['Chassis & running-gear parts', '7 frames · 3 materials · 4 forks · 4 shocks · 5 brakes · 3 ABS · 5 wheels · 5 tyres · 5 fairings · 7 exhausts · 6 gearboxes · 8 electronics', 'Every part has cost, weight and stat modifiers'],
            ['Research technologies', String(UNIQUE_TECHS.length), '10 categories with prerequisites and feasibility years'],
            ['Regions', String(REGIONS.length), 'Each with base market, growth, price sensitivity and EV adoption year'],
            ['AI competitors', String(COMPETITOR_SEEDS.length), 'Distinct philosophies and category portfolios'],
            ['Decision events', '18', 'Historic (1973, 1979, 2008) and random (fires, strikes, recalls)'],
            ['Race series', '4', 'Club, National, World, Electric'],
            ['Achievements', String(ACHIEVEMENTS.length), 'Lifetime and design milestones'],
            ['Company levels', String(COMPANY_LEVELS.length), 'Workshop → Technology Leader'],
            ['Founding philosophies', String(Object.keys(PHILOSOPHIES).length), 'Permanent company-wide modifiers'],
            ['Founding countries', String(COUNTRIES.length), 'Determine the home region'],
          ]}
        />
      </Sub>
    </Section>
  )
}

export function Setting() {
  const burn = startingBurn()
  const ref = referenceBuild()
  return (
    <Section id="setting" number="02" title="Setting & The Company" lede="There is no fictional world here — the setting is the real motorcycle industry, 1960 onward, with fictional brands. The player’s company is the only thing that is theirs to define.">
      <Sub title="The premise" intro="January 1960. A small workshop, a handful of staff and a loan-free pile of cash. Every month costs money; the only way to make it back is to put a motorcycle on sale that someone wants at a price that clears the dealer’s margin.">
        <P>
          The world starts where motorcycling did: scooters are a third of all sales, cafe racers are the enthusiast’s choice, cruisers rule North America and the engine of the day is an air-cooled pushrod single or parallel twin with drum brakes. Through the game the player sees the industry’s real inflection points as either research options or events: the disc brake (1968), the inline four (1969), the 1973 oil crisis, monoshocks (1974), fuel injection (1985), ABS (1988), the 2008 financial crisis, the electric drivetrain (2006) and solid-state batteries (2029).
        </P>
      </Sub>

      <Sub title="Founding the company" intro="The New Company wizard collects five decisions. All are permanent for that save.">
        <Table
          head={['Decision', 'Options', 'Effect']}
          rows={[
            ['Company name', 'Free text', 'Appears in news, awards and the Rating screen'],
            ['Country', `${COUNTRIES.length} countries`, 'Sets the home region: awareness starts at 12 (vs 2 elsewhere) and the first dealership is opened there for free'],
            ['Philosophy', 'Six philosophies (below)', 'Company-wide stat, cost and demand modifiers'],
            ['Logo', 'Shape × primary colour × optional secondary colour', 'Rendered as the brand mark across the UI'],
            ['Difficulty', 'Easy / Normal / Hard', `Starting cash ${money(900000)} / ${money(650000)} / ${money(400000)}; demand ×1.25 / ×1.0 / ×0.85; event chance ×1.3 on Hard; AI tech level −4 / 0 / +4`],
          ]}
        />
        <Table
          caption="Founding philosophies"
          head={['Philosophy', 'Pitch', 'Mechanical bonus']}
          rows={Object.entries(PHILOSOPHIES).map(([id, p]) => [<strong key={id}>{p.name}</strong>, p.description, p.bonus])}
        />
        <Callout title="Implementation detail">
          Philosophy modifiers are applied inside the calculators, not as UI multipliers: Performance gives ×1.08 hp per litre and −5 engine reliability; Reliability +10 engine / +5 bike reliability; Affordable ×0.92 engine and ×0.94 bike unit cost plus ×1.1 commuter appeal; Luxury ×1.05 unit cost but ×1.15 price tolerance in the market; Innovation ×1.15 research speed and RP, +6 tech score; Adventure ×1.12 adventurer appeal and +5 racing score on dual-sport bikes.
        </Callout>
      </Sub>

      <Sub title="Home region mapping">
        <Table
          head={['Country', 'Home region']}
          rows={[
            ['United States', 'North America'],
            ['India', 'India & South Asia'],
            ['Japan, Taiwan, Thailand, Australia', 'East Asia'],
            ['Brazil', 'Latin America'],
            ['United Kingdom, Germany, Italy, Spain, France, Austria, Sweden, Czech Republic', 'Europe'],
          ]}
        />
      </Sub>

      <Sub title="Starting state (Normal)" intro="Everything a new save contains at 1 January 1960.">
        <StatGrid>
          <Stat label="Cash" value={money(650000)} hint="No loan" />
          <Stat label="Reputation" value="12 / 100" hint="Reliability reputation 50" />
          <Stat label="Research points" value="60 RP" hint="Enough for one 1960 tech" />
          <Stat label="Staff" value="3 · 1 · 1" hint="Engineers · Designers · Marketers, skill 1.0" />
          <Stat label="Factory" value="1 line · 15 workers" hint="150 units/month base, QC level 0" />
          <Stat label="Offices" value="Level 1 · 1" hint="Garage Workbench, Shop Floor Desk" />
          <Stat label="Monthly burn" value={money(burn.total)} hint={`${money(burn.salaries)} salaries + ${money(burn.upkeep)} upkeep`} />
          <Stat label="Runway" value={`${Math.floor(650000 / burn.total)} months`} hint="Before any development spend" />
        </StatGrid>
        <Callout title="Why the runway matters" tone="warn">
          The reference starter bike (Section 04) costs about {money(ref.engine.stats.devCost + ref.bike.stats.devCost)} to develop and {ref.engine.stats.devMonths + ref.bike.stats.devMonths} months to reach a prototype. A Normal player who dithers for a year will reach production with under {money(650000 - burn.total * 12 - ref.engine.stats.devCost - ref.bike.stats.devCost)} in the bank. The tutorial exists to prevent exactly this.
        </Callout>
      </Sub>

      <Sub title="Company growth ladder" intro="Company level is recomputed every month from lifetime units sold and reputation. Each level raises the number of active models and production lines allowed.">
        <Table
          head={['Lvl', 'Title', 'Model slots', 'Line cap', 'Lifetime sales', 'Reputation']}
          rows={COMPANY_LEVELS.map((l) => [l.level, <strong key={l.level}>{l.name}</strong>, l.slots, l.lines, l.minSales.toLocaleString(), l.minRep])}
        />
      </Sub>
    </Section>
  )
}

export function GameStart() {
  const ref = referenceBuild()
  return (
    <Section id="start" number="03" title="How the Game Starts" lede="The first fifteen minutes are scripted by a six-step tutorial that follows the core loop once, end to end. Each step is tied to a screen and auto-advances when the player performs the action.">
      <Sub title="Flow: title → wizard → hub">
        <Table
          head={['#', 'Screen', 'What happens']}
          rows={[
            ['1', 'Main Menu', 'Showcase bikes assemble themselves in nine stages while the feature list cycles. Options: Continue, New Company (3 save slots), Load, Settings.'],
            ['2', 'New Company wizard', 'Name, country, philosophy, logo, difficulty. Confirm creates the save and posts the founding news item.'],
            ['3', 'Hub (Home)', 'Twelve tiles: New Bike Project, Research, Factory, Market, Rating, Reviews, Finance, Company & Staff, Racing, Headquarters, News, Achievements, Settings. The top bar shows date, cash, and the Pause / 1× / 2× / 3× speed controls.'],
            ['4', 'Tutorial card', 'Appears over the hub and walks the player through the six steps below. Skippable at any time.'],
          ]}
        />
      </Sub>

      <Sub title="Tutorial steps (verbatim from the build)">
        <Table
          head={['Step', 'Title', 'Guidance', 'Advances when']}
          rows={[
            ['0', 'Welcome to the workshop', 'It is January 1960. You have a small team, a little cash, and a lot of ambition. Every month costs money, so let us get a bike on sale quickly.', 'Player taps Continue'],
            ['1', 'Research your first technology', 'Open R&D and start a research project. Research points accumulate from your engineers each month. Early engine tech unlocks better layouts and parts.', 'startResearch()'],
            ['2', 'Design an engine', 'In Design, create an engine. Bore, stroke and compression decide power and reliability. Keep it simple for your first bike — a reliable single sells.', 'addEngine()'],
            ['3', 'Design a motorcycle', 'Now wrap your engine in a chassis. Pick a category the market wants, choose parts you can afford, pick a paint colour and preview it in 3D.', 'addBike()'],
            ['4', 'Set a price and start production', 'When the prototype is finished, set a price near the suggested fair price and assign it to a production line in the Factory.', 'startProduction()'],
            ['5', 'Watch the market', 'Press play and watch sales roll in. Read reviews, compare rivals in Market, and reinvest profits into research and marketing. Good luck.', 'Dismiss'],
          ]}
        />
      </Sub>

      <Sub title="Reference first build" intro="What a sensible 1960 opening looks like, computed with the live calculators at starting staff levels under the Reliability philosophy.">
        <div className="grid gap-4 md:grid-cols-2">
          <Figure src="/parts/engines/single.webp" alt="Single-cylinder engine asset" caption={`${ref.engine.name}: ${ref.engine.stats.displacement}cc single, ${ref.engine.stats.hp} hp @ ${ref.engine.stats.peakRpm.toLocaleString()} rpm, ${ref.engine.stats.torque} Nm, reliability ${ref.engine.stats.reliability}. Unit cost $${ref.engine.stats.unitCost.toLocaleString()}, development ${money(ref.engine.stats.devCost)} over ${ref.engine.stats.devMonths} months.`} ratio="aspect-[4/3]" />
          <Figure src="/bikes/cafe.webp" alt="Cafe racer category art" caption={`${ref.bike.name}: cafe racer, cradle frame, twin shocks, drum brake, wire wheels, twin pipes. ${ref.bike.stats.weight} kg, ${ref.bike.stats.topSpeed} km/h, 0–100 in ${ref.bike.stats.accel}s, overall ${ref.bike.stats.overall}. Unit cost $${ref.bike.stats.unitCost.toLocaleString()}, fair price $${ref.fair.toLocaleString()}, development ${money(ref.bike.stats.devCost)} over ${ref.bike.stats.devMonths} months.`} ratio="aspect-[4/3]" />
        </div>
        <Callout title="Economics of the opening">
          At the fair price the dealer keeps 12%, leaving ${Math.round(ref.fair * 0.88).toLocaleString()} per unit against a unit cost of ${ref.bike.stats.unitCost.toLocaleString()} — a gross margin of {Math.round(((ref.fair * 0.88 - ref.bike.stats.unitCost) / (ref.fair * 0.88)) * 100)}%. One line at 150 units/month therefore clears roughly {money((ref.fair * 0.88 - ref.bike.stats.unitCost) * 150)} gross before salaries and upkeep, if the market will absorb the volume. Selling through is the real constraint: with reputation 12 and awareness 12 the brand factor is weak, so early pricing slightly under fair is the recommended opening.
        </Callout>
      </Sub>
    </Section>
  )
}

export function CoreLoop() {
  return (
    <Section id="loop" number="04" title="Core Game Loop" lede="One loop, run many times across a century. The player plans in the pause state and watches outcomes resolve each simulated month.">
      <Sub title="The macro loop">
        <ol className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
          {[
            ['Research', 'Spend RP + cash to unlock a technology. One project at a time.'],
            ['Design engine', 'Choose layout, geometry and parts. Pay dev cost, wait dev months.'],
            ['Design bike', 'Wrap an engine in a chassis and parts for a category. Pay dev cost, wait.'],
            ['Produce', 'Assign the prototype to a production line. Inventory builds monthly.'],
            ['Sell', 'Price vs fair price, brand, reviews and freshness decide market share.'],
            ['Reinvest', 'Profit funds staff, offices, dealers, marketing, racing and the next research.'],
          ].map(([t, d], i) => (
            <li key={t} className="break-inside-avoid rounded-lg border border-border bg-card p-4">
              <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
              <p className="font-display text-lg">{t}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
      </Sub>

      <Sub title="Time & pacing" intro="The simulation advances one month per tick. The player chooses the tick rate; any decision event or the pause button stops the clock.">
        <Table
          head={['Control', 'Real time per month', 'One game year', 'Intended use']}
          rows={[
            ['Pause', '—', '—', 'All planning, designing and shopping happens paused'],
            ['Normal (1×)', '2.6 s', '31 s', 'Reading news and watching a launch'],
            ['Fast (2×)', '1.3 s', '16 s', 'Waiting out development'],
            ['Fastest (3×)', '0.55 s', '6.6 s', 'Skipping quiet years'],
          ]}
        />
      </Sub>

      <Sub title="The monthly tick — resolution order" intro="tickMonth() is deterministic apart from the random rolls noted. Order matters: production happens before sales, finance after sales, reputation after finance.">
        <Table
          dense
          head={['#', 'Phase', 'What resolves']}
          rows={[
            ['1', 'Research', 'Add monthly RP. Decrement the active project by researchSpeed; unlock on completion.'],
            ['2', 'Development', 'Engines in development −1 month; bikes only progress once their engine is ready. Finished bikes receive their critic review and launch year.'],
            ['3', 'Production', 'Each assigned line builds lineCapacity × workerFactor units; COGS = units × unitCost × cost modifiers. Skipped during a halt event.'],
            ['4', 'Market', 'For each region × unlocked category: compute demand, build the entrant list (player bikes with inventory + AI lineups), split demand by attraction share, sell up to inventory. Revenue = units × price × 0.88.'],
            ['4b', 'Warranty & holding', 'Warranty = sales × unitCost × defectRate × reliability penalty. Holding cost = $6 per unit of inventory.'],
            ['5', 'Competitors', 'AI tech level grows; new models launch; price wars trigger if the player holds >35% of a category.'],
            ['6', 'Finance', 'Salaries, upkeep (factory, lines, automation, offices, dealers), marketing spend → awareness, dealer awareness drift, loan interest at 0.75%/month and 2% auto-repayment.'],
            ['7', 'Racing', 'Each series entry resolves a round: position, points, prize money, DNF roll.'],
            ['—', 'Profit', 'profit = revenue − COGS − salaries − marketing − upkeep − interest − warranty − racing; cash += profit. Below −$200k the bank forces an emergency loan at 110% and reputation −2.'],
            ['8', 'Reputation', 'Reputation eases 3.5% per month toward a target built from sales-weighted review score, market share, awareness, awards and race wins. Company level may rise.'],
            ['9', 'Modifiers', 'Temporary event modifiers count down and reset.'],
            ['10', 'Record', 'Append the MonthRecord to history (240 months kept).'],
            ['11', 'Events', 'Roll each eligible event once; the first hit pauses the game with a choice.'],
            ['12', 'Achievements', 'Evaluate all unlock checks; post news for new ones.'],
            ['13', 'Date', 'Advance the month; on a new year run awards, staff training (+0.02 skill, cap 1.8) and 2% upkeep inflation.'],
          ]}
        />
      </Sub>

      <Sub title="Player verbs" intro="Everything the player can do, grouped by the screen that exposes it.">
        <Table
          dense
          head={['Screen', 'Actions']}
          rows={[
            ['New Bike Project (Design)', 'Create engine (ICE or electric), create bike, facelift an existing model (new generation), create a trim'],
            ['Research', 'Start research, cancel research (refunds 50% RP)'],
            ['Factory', 'Add line, assign/unassign a model to a line, upgrade automation (3 levels), upgrade QC (3 levels), set worker headcount'],
            ['Market', 'Set price per model, start/stop a marketing campaign per region, open dealerships, compare against AI lineups'],
            ['Company & Staff', 'Hire/fire engineers, designers, marketers (0–500 each)'],
            ['Headquarters', 'Upgrade R&D office and Manufacturing office (5 tiers each)'],
            ['Finance', 'Take loan (to credit limit), repay loan, read the P&L history'],
            ['Racing', 'Enter a series with a model (12-round season), withdraw'],
            ['Reviews / Rating / News / Achievements', 'Read-only feedback surfaces'],
            ['Settings', 'Sound, music, haptics, reduced motion; save / quit'],
          ]}
        />
      </Sub>

      <Sub title="Feedback loops">
        <Bullets
          items={[
            <><strong>Positive:</strong> good reviews → higher attraction and reputation → more sales → more lifetime units → higher company level → more model slots and lines.</>,
            <><strong>Negative:</strong> every model loses 4% attraction per year of age (floor 60%), so a lineup must be refreshed; AI rivals react to dominance with 7% price cuts and faster launches.</>,
            <><strong>Economic brake:</strong> inventory costs $6/unit/month and warranty scales with poor reliability, so over-producing a bad bike is punished twice.</>,
            <><strong>Catch-up:</strong> research points flow from engineers even with no income, and the emergency credit line keeps a failing company alive at a cost — the game avoids hard game-over screens.</>,
          ]}
        />
      </Sub>
    </Section>
  )
}
