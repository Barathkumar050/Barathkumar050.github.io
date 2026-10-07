import { Bullets, Callout, Figure, Formula, P, Section, Stat, StatGrid, Sub, Table, money } from '../primitives'
import { TECH_CATEGORIES, type TechCategory } from '@/lib/game/data/tech'
import { OFFICE_META, OFFICE_TIERS } from '@/lib/game/data/offices'
import { COMPANY_LEVELS } from '@/lib/game/data/world'
import { UNIQUE_TECHS, techName } from '../data'

export function Research() {
  const cats = Object.keys(TECH_CATEGORIES) as TechCategory[]
  return (
    <Section id="research" number="08" title="Research & Technology Tree" lede={`${UNIQUE_TECHS.length} technologies in ten categories. Each has a feasibility year, a research-point price, a cash price, a base duration and prerequisites. Only one project runs at a time.`}>
      <Sub title="Research economy">
        <div className="grid gap-4 md:grid-cols-2">
          <Formula label="Research points per month">{`RP/mo = round(engineers × 2.2 × skill × (Innovation ? 1.15 : 1)
          × (1 + 0.1 × active race entries) + 2 + 2 × (R&D level − 1))`}</Formula>
          <Formula label="Research speed (months consumed per tick)">{`speed = clamp(0.6 + engineers × 0.06 × skill, 0.6, 2.5)
        × (Innovation ? 1.15 : 1) × (1 + 0.15 × (R&D level − 1))`}</Formula>
        </div>
        <Bullets
          items={[
            <>Starting a project spends the RP and cash immediately. Cancelling refunds 50% of RP, no cash.</>,
            <>A race win grants +20 RP, a podium +8 RP — racing is a research accelerator by design.</>,
            <>Events can grant lump RP: Efficiency programme +120, Emissions compliance +150, Battery licence +300.</>,
            <>Technologies are gated by year so a 1960 company cannot rush to fuel injection; the tree is also the game&apos;s history lesson.</>,
          ]}
        />
      </Sub>

      {cats.map((cat) => {
        const list = UNIQUE_TECHS.filter((t) => t.category === cat).sort((a, b) => a.year - b.year)
        return (
          <Sub key={cat} title={`${TECH_CATEGORIES[cat].name} (${list.length})`}>
            <Table
              dense
              head={['Year', 'Technology', 'RP', 'Cash', 'Months', 'Requires', 'Unlocks']}
              rows={list.map((t) => [
                t.year,
                <span key={t.id}>
                  <strong>{t.name}</strong>
                  <br />
                  <span className="text-muted-foreground">{t.description}</span>
                </span>,
                t.rp,
                money(t.cost),
                t.months,
                t.prereqs.length ? t.prereqs.map((p) => techName(p)).join(', ') : '—',
                t.unlocks,
              ])}
            />
          </Sub>
        )
      })}

      <Callout title="Known data issue" tone="warn">
        <code>inline_triple</code> is declared twice in <code>lib/game/data/tech.ts</code> with slightly different RP/months (90/8 vs 95/7). <code>TECH_MAP</code> keeps the last entry, so the game uses 95 RP over 7 months; the Research list shows the technology twice. Remove the first entry before ship.
      </Callout>
    </Section>
  )
}

export function Manufacturing() {
  return (
    <Section id="manufacturing" number="09" title="Manufacturing, Factory & Headquarters" lede="Production turns a ready design into inventory. Capacity, defects and unit cost are driven by lines, automation, workers, quality control, manufacturing technologies and the two headquarters offices.">
      <Figure src="/art/factory.webp" alt="Factory key art" caption="Factory screen art. Lines are shown as cards with the assigned model’s sprite." />

      <Sub title="Production lines">
        <StatGrid>
          <Stat label="Base capacity" value="150 / mo" hint="Per line, automation 0" />
          <Stat label="Line cost" value="$150k × (1 + 0.5 × lines)" hint="2nd line $225k, 3rd $300k…" />
          <Stat label="Workers per line" value="15" hint="−30% per automation level" />
          <Stat label="Line upkeep" value="$4,000 / mo" hint="+ $3,000 per automation level" />
        </StatGrid>
        <div className="grid gap-4 md:grid-cols-2">
          <Formula label="Line capacity">{`capacity = 150 × (1 + 0.5 × automation)
         × (1 + 0.08 × (Manufacturing office − 1))
         × Assembly Line 1.2 × Robotic Welding 1.25 × Digital Factory 1.3
→ fully upgraded single line ≈ 150 × 2.5 × 1.32 × 1.95 ≈ 965 units/mo`}</Formula>
          <Formula label="Output & worker shortfall">{`workersNeeded = Σ round(15 × (1 − 0.3 × automation))
workerFactor  = clamp(workers / workersNeeded, 0, 1)
units built   = round(capacity × workerFactor)   per line
COGS          = units × unitCost × event cost mod × (1 − 0.02 × (Mfg office − 1))`}</Formula>
        </div>
        <Table
          caption="Automation levels"
          head={['Level', 'Requires', 'Upgrade cost', 'Capacity', 'Workers/line', 'Extra upkeep']}
          rows={[
            ['0', '—', '—', '×1.0', '15', '—'],
            ['1', 'Moving Assembly Line', '$200k', '×1.5', '11', '$3k'],
            ['2', 'Robotic Welding', '$400k', '×2.0', '6', '$6k'],
            ['3', 'Digital Factory', '$600k', '×2.5', '2', '$9k'],
          ]}
        />
      </Sub>

      <Sub title="Quality control & defects">
        <Formula label="Defect rate">{`defects = 0.06 × (1 − 0.22 × QC level) × (1 − 0.1 × (Mfg office − 1))
        × Quality Circles 0.7 × Digital Factory 0.6
QC upgrade cost = $100k × (level + 1), max level 3`}</Formula>
        <P>Defects do not reduce output; they feed the monthly warranty bill and the Quality Issue event (Section 13). A maxed company runs at roughly 0.06 × 0.34 × 0.6 × 0.42 ≈ 0.5% versus the 6% starting rate.</P>
      </Sub>

      <Sub title="Workforce & salaries">
        <Table
          head={['Role', 'Monthly salary', 'Cap', 'Effect']}
          rows={[
            ['Engineer', '$3,000', '500', 'Research points, research speed, engine & bike dev speed, reliability bonus'],
            ['Designer', '$2,600', '500', 'Style bonus (min(14, n × 1.2 × skill)), bike dev speed'],
            ['Marketer', '$2,400', '500', 'Campaign efficiency (1 + n × 0.08 × skill)'],
            ['Factory worker', '$1,500', '2,000', 'Fills line headcount; shortfall scales output down linearly'],
          ]}
        />
        <P className="text-sm text-muted-foreground">Skills start at 1.0 and train +0.02 every January to a cap of 1.8. Adding a line auto-hires 15 workers. The Strike event can permanently raise salaries 15%.</P>
      </Sub>

      <Sub title="Headquarters offices" intro="Two office tracks, five tiers each. Tiers are gated by company level and carry monthly upkeep.">
        {(['rnd', 'manufacturing'] as const).map((kind) => (
          <div key={kind} className="flex flex-col gap-3">
            <h4 className="font-semibold">
              {OFFICE_META[kind].title} — <span className="font-normal text-muted-foreground">{OFFICE_META[kind].subtitle}</span>
            </h4>
            <P className="text-sm">{OFFICE_META[kind].effects.join(' · ')}</P>
            <Table
              dense
              head={['Tier', 'Name', 'Cost', 'Upkeep / mo', 'Company level', 'Description']}
              rows={OFFICE_TIERS[kind].map((t) => [t.level, <strong key={t.level}>{t.name}</strong>, t.cost ? money(t.cost) : '—', t.upkeep ? money(t.upkeep) : '—', `${t.companyLevel} (${COMPANY_LEVELS[t.companyLevel - 1].name})`, t.blurb])}
            />
          </div>
        ))}
      </Sub>

      <Sub title="Fixed upkeep summary">
        <Table
          head={['Item', 'Monthly cost', 'Notes']}
          rows={[
            ['Factory base', '$6,000 at start', 'Inflates 2% every year'],
            ['Per production line', '$4,000', 'Plus $3,000 per automation level'],
            ['Offices', '$0 – $170,000', 'Sum of both office tiers'],
            ['Dealerships', '$2,500 each', 'Section 10'],
            ['Inventory holding', '$6 per unit', 'Charged on unsold stock'],
          ]}
        />
      </Sub>
    </Section>
  )
}
