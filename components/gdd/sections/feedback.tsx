import { Bullets, Callout, Figure, Formula, P, Section, Sub, Table, money } from '../primitives'
import { ACHIEVEMENTS, RACE_SERIES } from '@/lib/game/data/achievements'
import { EVENTS } from '@/lib/game/data/events'
import { techName } from '../data'

export function Reviews() {
  return (
    <Section id="reviews" number="11" title="Reviews, Reputation & Rating" lede="When a prototype completes, critics score it 1–10 in seven disciplines against what the category’s AI benchmark is doing that year. The review is permanent for that generation and multiplies attraction for the life of the model.">
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          ['critic', 'The Critic', 'Overall verdict'],
          ['journalist', 'The Journalist', 'Performance & handling'],
          ['rider', 'The Rider', 'Comfort & reliability'],
          ['buyer', 'The Buyer', 'Value & styling'],
        ].map(([id, name, role]) => (
          <Figure key={id} src={`/reviewers/${id}.webp`} alt={`${name} reviewer portrait`} ratio="aspect-square" caption={`${name} — ${role}`} />
        ))}
      </div>
      <Sub title="Scoring">
        <Formula label="Review algorithm (lib/game/sim/review.ts)">{`bench   = mean AI score in the category this year (or 48 + 0.55 × years since 1960)
expect(k) = clamp(bench × (categoryWeight[k] / meanWeight)^0.45, 8, 95)
rate(stat, k) = clamp(5.5 + (stat − expect(k)) / 9, 1, 10)

performance = rate(performanceScore)   handling, comfort, reliability, technology, styling likewise
value       = clamp(5.5 + (fairPrice / price − 1) × 9, 1, 10)
economy     = rate(economyScore)                       (folded in at 15%)

overall = clamp(0.85 × weightedMean(scores, categoryWeights + value 1.3) + 0.15 × economy, 1, 10)`}</Formula>
        <Bullets
          items={[
            <>Nine review points above the category&apos;s expectation in a discipline earn one full point above 5.5.</>,
            <>Value is the only score the player can change after the prototype: it is computed at review time, so price <em>before</em> development completes.</>,
            <>The quote is the best discipline&apos;s “high” line if it is ≥7 and nothing is below 5; the worst discipline&apos;s “low” line if anything is ≤4; otherwise both are concatenated.</>,
          ]}
        />
        <Table
          caption="Quote bank"
          head={['Discipline', 'High', 'Low']}
          rows={[
            ['Performance', 'Acceleration that rearranges your internal organs.', 'Performance is, charitably, relaxed.'],
            ['Handling', 'It changes direction like a thought.', 'Corners are approached with a certain reluctance.'],
            ['Comfort', 'You could cross a continent and arrive fresh.', 'After an hour we were looking for excuses to stop.'],
            ['Reliability', 'Built like a bank vault. It will outlive its owner.', 'Our test bike spent more time on the stand than the road.'],
            ['Technology', 'The electronics package is a generation ahead.', 'Technologically, this is yesterday’s motorcycle.'],
            ['Value', 'At this price it is practically theft.', 'The price tag is the hardest thing to swallow.'],
            ['Styling', 'Heads turn. Every single time.', 'Styling appears to have been an afterthought.'],
          ]}
        />
      </Sub>
      <Sub title="Awards">
        <P>Every January the best-reviewed model that sold last month is a candidate. If its review is ≥7.8 and its overall beats the category&apos;s AI average by more than 6, there is a 50% chance it wins “[Category] of the Year”: +5 reputation, +1 lifetime award. The Award Nomination event is a second, player-triggered path (60% at $20k).</P>
      </Sub>
      <Sub title="Rating screen">
        <P>A league table of the player and the six AI companies by reputation and market share, with each company&apos;s colour and philosophy. It is the game&apos;s scoreboard; there is no win condition beyond it and the achievements list.</P>
      </Sub>
    </Section>
  )
}

export function Racing() {
  return (
    <Section id="racing" number="12" title="Racing" lede="Racing is an optional reputation and research engine. The player enters a finished model in a series; each month resolves one round for twelve rounds.">
      <Figure src="/art/race.webp" alt="Racing key art" />
      <Table
        head={['Series', 'From', 'Requires', 'Entry fee', 'Win prize', 'Field strength', 'Rules']}
        rows={RACE_SERIES.map((r) => [<strong key={r.id}>{r.name}</strong>, r.year, techName(r.requiresTech), money(r.entryFee), money(r.prize), `+${r.fieldBonus}`, r.evOnly ? 'Electric only' : 'Combustion only'])}
      />
      <Formula label="Round resolution">{`playerScore = 0.5 × performanceScore + 0.35 × handling + 0.15 × reliability
            + 5 (Performance philosophy, or Adventure philosophy on a dual-sport) + 4 (Race Engineering) ± 8
field       = 48 + 0.55 × (year − 1960) + fieldBonus ± 4
diff → position: >10 → P1 · >5 → P2 · >1 → P3 · >−4 → P4–6 · else P7–12
points: 25 20 16 13 11 10 9 8 7 6 5 4
DNF chance = (100 − reliability) / 400 per round (forfeits the result)
P1: prize, +20 RP, reputation + (1 | 2 with Factory Team) × (club 0.5 · national 1.0 · world 1.6)
P2–3: 30% prize, +8 RP, reputation +0.3
Season ≥160 points → championship: reputation +6
Running cost = entry fee / 12 per month; +10% RP generation per active entry`}</Formula>
      <Callout title="Design intent" tone="design">
        Club racing in 1960 costs $30k and pays $15k per win — it is a cheap reputation pump for a new brand with a quick bike. World GP is a prestige sink that only pays off through the ×1.6 reputation multiplier and the Factory Team doubling.
      </Callout>
    </Section>
  )
}

export function Events() {
  return (
    <Section id="events" number="13" title="Decision Events" lede="Eighteen events interrupt the clock with a choice. Historic events are year-gated and fire once; operational events can recur. Hard difficulty multiplies every chance by 1.3.">
      <Table
        dense
        head={['Event', 'Window', 'Monthly chance', 'Situation', 'Choices']}
        rows={EVENTS.map((e) => [
          <strong key={e.id}>{e.title}</strong>,
          `${e.year ?? 'any'}${e.until ? `–${e.until}` : e.year ? '+' : ''}${e.once ? ' · once' : ''}`,
          `${(e.chance * 100).toFixed(1)}%`,
          e.body,
          <ul key={`${e.id}-c`} className="flex flex-col gap-1">
            {e.choices.map((c) => (
              <li key={c.effectId}>
                <strong>{c.label}</strong> — {c.description}
              </li>
            ))}
          </ul>,
        ])}
      />
      <P className="text-sm text-muted-foreground">Several events carry conditions beyond the year gate (e.g. Quality Issue requires recent sales, Workers Strike requires a workforce). Modifier effects (demand, fuel price, cost, salary multiplier, production halt) live in <code>GameState.modifiers</code> with a countdown.</P>
    </Section>
  )
}

export function Achievements() {
  return (
    <Section id="achievements" number="14" title="Achievements" lede={`${ACHIEVEMENTS.length} achievements evaluated every month. They double as the game’s long-term goal structure.`}>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((a) => (
          <div key={a.id} className="break-inside-avoid rounded-md border border-border bg-card px-3 py-2">
            <p className="text-sm font-semibold">{a.name}</p>
            <p className="text-xs text-muted-foreground">{a.description}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}
