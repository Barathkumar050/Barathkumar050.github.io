import { Bullets, Callout, Figure, P, Section, Stat, StatGrid, Sub, Table } from '../primitives'

const PALETTE = [
  ['Royal blue', '#0b2d7a', '--background', 'Every screen’s base'],
  ['Navy', '#071a4a', '--navy', 'Depth, modal scrims, gradients'],
  ['White', '#ffffff', '--foreground / --primary', 'Type, primary buttons, glass borders'],
  ['Money green', '#3ccb4f', '--accent / --money / --ev', 'Cash, profit, electric, positive deltas'],
  ['Rating yellow', '#ffd43b', '--gold / --warning', 'Stars, awards, cautions'],
  ['Alert red', '#ff5c5c', '--destructive', 'Losses, recalls, DNF'],
]

export function ArtDirection() {
  return (
    <Section id="art" number="15" title="Art Direction & Audio" lede="Direction: a bright, friendly tycoon — royal-blue glass panels, white display type and money-green numbers — wrapping photoreal-leaning renders of real motorcycle hardware. The UI is the showroom; the parts are the stars.">
      <Sub title="Visual pillars">
        <Bullets
          items={[
            <><strong>Glass on blue.</strong> Panels are translucent white at 7–16% over a royal-blue base, with 18% white borders. One palette for every screen; no per-screen theming.</>,
            <><strong>Hardware is photographic.</strong> Engine, frame, fork, brake, wheel, tyre, fairing and exhaust assets are rendered as studio product shots on neutral backgrounds (WebP, 4:3), so the catalogue reads like a parts brochure.</>,
            <><strong>Category art is a silhouette.</strong> Nine 16:9 hero renders establish each category at a glance and are reused as design-screen headers and Market cards.</>,
            <><strong>The player’s bike is procedural.</strong> Bike2D (SVG sprite) and Bike3D (react-three-fiber) draw the exact spec — category silhouette, frame type, fork, shock, wheels, tyre tread, fairing, exhaust routing, engine block and cylinder count, paint, accent and finish.</>,
          ]}
        />
      </Sub>

      <Sub title="Colour system">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PALETTE.map(([name, hex, token, use]) => (
            <div key={hex} className="break-inside-avoid flex items-center gap-3 rounded-lg border border-border bg-card p-3">
              <span className="size-12 shrink-0 rounded-md border border-border" style={{ backgroundColor: hex }} aria-hidden />
              <div className="min-w-0">
                <p className="text-sm font-semibold">{name}</p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  {hex} · {token}
                </p>
                <p className="text-xs text-muted-foreground">{use}</p>
              </div>
            </div>
          ))}
        </div>
        <P className="text-sm text-muted-foreground">Chart colours reuse the same five hues. Surface tokens (<code>--card</code>, <code>--surface</code>, <code>--steel</code>, <code>--muted</code>) are white at 9 / 7 / 16 / 8% alpha. Radius scale is derived from one <code>--radius</code> value.</P>
      </Sub>

      <Sub title="Typography">
        <Table
          head={['Role', 'Face', 'Usage']}
          rows={[
            ['Display', 'Lilita One', 'Hub tile labels, screen titles, big numbers. Rounded, heavy, tycoon-friendly. Always uppercase-ish tracking-wide.'],
            ['Body & headings', 'Inter', 'All UI copy, tables, stat labels. 14 px minimum, 1.5 line height.'],
            ['Mono', 'System monospace', 'Part IDs, formulas, debug'],
          ]}
        />
      </Sub>

      <Sub title="Asset inventory">
        <Table
          dense
          head={['Folder', 'Files', 'Format', 'Purpose']}
          rows={[
            ['/art', '4', 'WebP 16:9', 'hero, factory, race key art; blueprint background for the designer'],
            ['/bikes', '9', 'WebP 16:9', 'One hero render per category'],
            ['/parts/engines', '5', 'WebP 4:3', 'single, parallel, v, boxer, inline (triple reuses inline)'],
            ['/parts/internals', '6', 'WebP 4:3', 'block, piston, crank, cam, carb, radiator — engine designer illustrations'],
            ['/parts/frames', '7', 'WebP 4:3', 'All frame types'],
            ['/parts/forks · shocks', '4 + 4', 'WebP 4:3', 'All suspension options'],
            ['/parts/brakes', '5', 'WebP 4:3', 'Drum → monoblock'],
            ['/parts/wheels · tires', '5 + 5', 'WebP 4:3', 'All wheel and tyre options'],
            ['/parts/fairings', '5', 'WebP 4:3', 'none, half, full, touring, winglets'],
            ['/parts/exhausts', '7', 'WebP 4:3', 'All exhaust options'],
            ['/reviewers', '4', 'WebP 1:1', 'Critic, journalist, rider, buyer portraits'],
            ['/audio/engines', '8', 'OGG loops', 'single, moped, parallel, v, boxer, inline, twostroke, electric'],
            ['/icons', '2 + favicons', 'PNG/SVG', 'PWA 192 / 512, light/dark favicons'],
          ]}
        />
        <Callout title="Asset gaps to close before ship" tone="warn">
          No dedicated renders exist for: inline-triple engine, frame materials, ABS units, gearboxes, electronics modules, ignition systems, motor types, battery packs. The catalogue falls back to related internals or text-only cards. Target: 4:3 WebP studio shots matching the existing set.
        </Callout>
      </Sub>

      <Sub title="Motion">
        <Bullets
          items={[
            <>One signature sequence: the nine-stage bike assembly (520 ms per stage, 3.2 s hold), used on the title screen and in the designer.</>,
            <>Hub tiles stagger in at 35 ms; toasts live 2.6 s; speed lines appear only when a build completes.</>,
            <>Reduced-motion setting disables the assembly animation and staggering.</>,
          ]}
        />
      </Sub>

      <Sub title="Audio">
        <Table
          head={['Layer', 'Content', 'Behaviour']}
          rows={[
            ['Engine samples', '8 recorded loops keyed to layout (singles under 125 cc play the moped loop)', 'Played in the engine designer and bike detail; exhaust applies gain, low-pass, bass and rate (Section 07)'],
            ['Month tick', 'Short mechanical click', 'Every simulated month while running'],
            ['UI', 'Button, confirm, error, achievement sting', 'Toggle in Settings'],
            ['Music', 'Looping bed', 'Toggle in Settings'],
            ['Haptics', 'Light tap on key confirmations (mobile)', 'Toggle in Settings'],
          ]}
        />
      </Sub>

      <Sub title="Screens">
        <Table
          dense
          head={['Screen', 'Layout', 'Key components']}
          rows={[
            ['Main Menu', 'Split: assembly showcase · save slots', 'Bike2D showcase, feature ticker, slot cards, New Company wizard modal'],
            ['Hub', '2/3-column tile grid + company overview', 'Twelve tiles with art, logo, reputation / development / share minis'],
            ['Design (New Bike Project)', 'Three-pane: engine or bike list · 3D/2D stage · spec panel', 'Engine designer with dyno chart; bike designer with part pickers, live stats, price suggestion'],
            ['Research', 'Category tabs → tech cards', 'Progress bar for active project, RP balance'],
            ['Factory', 'Line cards + global controls', 'Assign model, automation, QC, workers'],
            ['Market', 'Region tabs', 'Demand by category, price editor, campaigns, dealers, AI lineups'],
            ['Finance', 'P&L table + charts', '240-month history, loan controls'],
            ['Company & Staff', 'Sliders', 'Hire counts, skill readouts, salary total'],
            ['Headquarters', 'Two office columns', 'Tier cards with cost, upkeep, effects'],
            ['Racing', 'Series cards', 'Enter / withdraw, standings'],
            ['Reviews · Rating · News · Achievements · Settings', 'Lists', 'Read-only feeds and toggles'],
          ]}
        />
        <Figure src="/art/blueprint-bg.webp" alt="Blueprint grid background used behind the designer stage" caption="The designer stage sits on this blueprint texture, the one place the UI departs from flat glass." />
      </Sub>
    </Section>
  )
}

export function Monetization() {
  return (
    <Section id="monetization" number="16" title="Monetization" lede="This build ships as a premium, fully unlocked game with no in-app purchases, advertising, soft currency or paywalls. The recommended commercial model and an optional ethical IAP layer are specified below for the production roadmap.">
      <Sub title="Current state (as built)">
        <StatGrid>
          <Stat label="Model" value="Premium" hint="One-time purchase / free web" />
          <Stat label="IAP" value="None" hint="No store code in the build" />
          <Stat label="Ads" value="None" />
          <Stat label="Soft currency" value="None" hint="Game cash only" />
        </StatGrid>
        <P>Everything in Sections 05–14 is reachable through play. Difficulty, speed and all content are available from the first session. Saves are local (three slots), so there is no account, server or entitlement system to maintain.</P>
      </Sub>

      <Sub title="Recommended model" intro="Premium with a free demo window. The game’s value is depth and a hundred-year arc, which suits an up-front price far better than a session-interruption model.">
        <Table
          head={['Platform', 'Price point', 'Mechanism']}
          rows={[
            ['Web (PWA)', 'Free demo', 'Play 1960–1975 (15 years) in one slot; a banner offers the full game'],
            ['Google Play (APK)', '$4.99 one-time', 'Unlocks all years and all three save slots'],
            ['iOS (future wrapper)', '$4.99 one-time', 'Same entitlement via StoreKit'],
            ['Steam (future)', '$9.99', 'Desktop UI pass, cloud saves, achievements mapped 1:1'],
          ]}
        />
      </Sub>

      <Sub title="Optional cosmetic & convenience IAP (non-pay-to-win)" intro="If the team adds IAP, these are the only items consistent with Pillar 3 (honest economics). Nothing below changes a stat, a price or a probability.">
        <Table
          head={['Item', 'Price', 'Content', 'Why it is safe']}
          rows={[
            ['Paint Shop pack', '$1.99', '12 extra colours + 2 finishes (pearl, candy)', 'Finish bonuses stay within the existing +0–5 style range'],
            ['Heritage Liveries', '$1.99', 'Period-correct stripe and number-board decal sets', 'Pure visual'],
            ['Showroom Mode', '$0.99', 'Photo mode with backgrounds and camera presets', 'Pure visual'],
            ['Chronicle', '$0.99', 'Exportable company history book (PDF) from the save', 'Pure utility'],
            ['Supporter badge', '$2.99', 'Logo frame on the Rating screen', 'Cosmetic'],
          ]}
        />
        <Callout title="Explicitly out of scope" tone="warn">
          No cash packs, no research-point packs, no development-time skips, no exclusive parts or technologies, no interstitial or rewarded ads. These would invalidate the economy model and the review/reputation feedback loop that the whole game is built on.
        </Callout>
      </Sub>

      <Sub title="Retention & live features (no monetization dependency)">
        <Bullets
          items={[
            <>Weekly “Scenario” starts (e.g. “1973: a cruiser company in the oil crisis”) using the existing event and modifier systems.</>,
            <>Shareable bike cards (PNG from Bike2D) to drive organic acquisition.</>,
            <>Leaderboards by lifetime revenue per difficulty if accounts are ever added.</>,
          ]}
        />
      </Sub>

      <Sub title="KPIs to track at launch">
        <Table
          head={['Metric', 'Target', 'Instrumentation']}
          rows={[
            ['Tutorial completion', '≥ 70%', 'tutorialStep reaching 5 or 99'],
            ['First bike in production', '≥ 60% of new saves', 'startProduction()'],
            ['D1 / D7 retention', '40% / 18%', 'Save load events'],
            ['Median years played per save', '≥ 25', 'GameState.year at last save'],
            ['Demo → full conversion (web)', '≥ 6%', 'Banner click → purchase'],
          ]}
        />
      </Sub>
    </Section>
  )
}

export function Technical() {
  return (
    <Section id="technical" number="17" title="Technical Overview" lede="A client-side Next.js application. The whole simulation runs in the browser; there is no server state.">
      <Table
        head={['Area', 'Implementation']}
        rows={[
          ['Framework', 'Next.js (App Router), React, TypeScript, Tailwind v4'],
          ['State', 'Zustand store (lib/game/store.ts); every mutation deep-clones state, applies, persists'],
          ['Simulation', 'Pure functions in lib/game/sim: engine.ts, bike.ts, review.ts, tick.ts'],
          ['Data', 'Static tables in lib/game/data: parts, tech, world, events, achievements, competitors, offices'],
          ['Rendering', 'Bike2D (SVG) and Bike3D (react-three-fiber) from a shared BikeSpec'],
          ['Audio', 'Web Audio: sample → gain → low-pass → bass shelf, parameters from the exhaust'],
          ['Persistence', 'localStorage: bct:save:{slot} (3 slots), bct:meta, bct:settings; SAVE_VERSION 1 with forward migration'],
          ['PWA', 'manifest.ts, 192/512 icons, installable; Android APK wraps the web build'],
          ['Animation', 'motion/react with reduced-motion switch'],
        ]}
      />
      <Sub title="Save migration">
        <P className="text-sm">
          <code>migrateSave()</code> backfills fields added after launch (offices default to level 1/1, bikes without an exhaust get <code>stock</code>). Any save whose <code>version</code> differs from <code>SAVE_VERSION</code> is refused by <code>loadGame()</code>; bump the version only for breaking changes and add a migration step.
        </P>
      </Sub>
      <Sub title="Performance budget">
        <Bullets
          items={[
            <>A month tick iterates regions × categories × entrants: at most 5 × 9 × (12 player + 60 AI) ≈ 3,000 attraction evaluations — well under 5 ms.</>,
            <>History is capped at 240 months and news at 80 items to keep saves under ~200 KB.</>,
            <>3D stage is lazy-loaded and disposed when leaving the designer.</>,
          ]}
        />
      </Sub>
      <Sub title="Open issues & production checklist">
        <Table
          head={['#', 'Item', 'Severity']}
          rows={[
            ['1', 'Duplicate inline_triple entry in TECHS (Section 08)', 'Low — cosmetic duplicate in Research list'],
            ['2', 'Missing part renders listed in Section 15', 'Medium — catalogue consistency'],
            ['3', 'Cloud save / account system absent', 'Medium — required for cross-device and Steam'],
            ['4', 'Localisation: all strings are inline English', 'Medium — extract before any non-English launch'],
            ['5', 'Analytics hooks for Section 16 KPIs not implemented', 'Low'],
          ]}
        />
      </Sub>
    </Section>
  )
}
