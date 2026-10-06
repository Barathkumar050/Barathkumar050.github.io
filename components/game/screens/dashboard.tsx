'use client'

import { useGame } from '@/lib/game/store'
import { formatMoney, formatNumber, monthlySalaries, monthlyResearchPoints, companyLevelFor } from '@/lib/game/sim/tick'
import { COMPANY_LEVELS } from '@/lib/game/data/world'
import { TECH_MAP } from '@/lib/game/data/tech'
import { GButton, Panel, Pill, SectionTitle, Stat, StatBar } from '../ui'
import { BikeSprite } from '../bike-sprite'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { MONTH_NAMES } from '@/lib/game/sim/tick'

export function Dashboard() {
  const game = useGame((s) => s.game)!
  const setScreen = useGame((s) => s.setScreen)
  const setDesignTarget = useGame((s) => s.setDesignTarget)

  const last = game.history[game.history.length - 1]
  const level = COMPANY_LEVELS[game.company.level - 1]
  const nextLevel = COMPANY_LEVELS[game.company.level]
  const inProduction = game.bikes.filter((b) => b.status === 'production')
  const developing = [...game.engines.filter((e) => e.status === 'developing').map((e) => ({ kind: 'Engine', name: e.name, left: e.devMonthsLeft })), ...game.bikes.filter((b) => b.status === 'developing').map((b) => ({ kind: 'Bike', name: b.name, left: b.devMonthsLeft }))]
  const burn = monthlySalaries(game) + game.factory.upkeep
  const chart = game.history.slice(-24).map((h) => ({ label: `${MONTH_NAMES[h.month - 1].slice(0, 1)}${String(h.year).slice(2)}`, revenue: h.revenue, profit: h.profit }))
  const bestSeller = [...inProduction].sort((a, b) => b.lastMonthSales - a.lastMonthSales)[0]
  const alerts: string[] = []
  if (game.cash < burn * 2 && game.cash >= 0) alerts.push('Cash covers less than two months of costs.')
  if (game.cash < 0) alerts.push('You are in overdraft. Take a loan or cut costs before bankruptcy at −$250k.')
  if (inProduction.length === 0 && developing.length === 0) alerts.push('Nothing in development or production — the market is waiting.')
  if (!game.researchQueue && game.researchPoints > 20) alerts.push('Research points unspent. Start a project in R&D.')
  const unlockable = Object.values(TECH_MAP).filter((t) => !game.unlockedTech.includes(t.id) && game.year >= t.year && t.prereqs.every((p) => game.unlockedTech.includes(p)) && game.researchPoints >= t.rp).length

  return (
    <>
      <SectionTitle hint="Your headquarters. Everything important at a glance.">Headquarters</SectionTitle>

      {alerts.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {alerts.map((a) => (
            <li key={a} className="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-sm text-warning">
              {a}
            </li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Stat label="Revenue (mo)" value={formatMoney(last?.revenue ?? 0)} />
        <Stat label="Profit (mo)" value={formatMoney(last?.profit ?? -burn)} tone={(last?.profit ?? -1) >= 0 ? 'good' : 'bad'} />
        <Stat label="Units sold (mo)" value={formatNumber(last?.unitsSold ?? 0)} sub={`${formatNumber(game.lifetime.unitsSold)} lifetime`} />
        <Stat label="Market share" value={`${((last?.marketShare ?? 0) * 100).toFixed(1)}%`} />
      </div>

      <Panel title="Company" action={<Pill tone="primary">Level {game.company.level}</Pill>}>
        <div className="flex flex-col gap-3">
          <StatBar label="Reputation" value={game.reputation} hint="Grows with good reviews, sales, awards and racing. Unlocks company levels and lets you charge more." />
          {nextLevel ? (
            <div className="flex flex-col gap-1.5">
              <StatBar label={`Sales toward ${nextLevel.name}`} value={Math.min(game.lifetime.unitsSold, nextLevel.minSales)} max={nextLevel.minSales} tone="muted" />
              <p className="text-xs text-muted-foreground">
                Also needs reputation {nextLevel.minRep}. Next level: {nextLevel.slots} model slots, {nextLevel.lines} production lines.
              </p>
            </div>
          ) : (
            <p className="text-xs text-accent">Maximum company level reached.</p>
          )}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-surface p-2">
              <div className="font-heading text-lg font-bold">{game.researchPoints}</div>
              <div className="text-muted-foreground">RP (+{monthlyResearchPoints(game)}/mo)</div>
            </div>
            <div className="rounded-lg bg-surface p-2">
              <div className="font-heading text-lg font-bold">
                {inProduction.length}/{level.slots}
              </div>
              <div className="text-muted-foreground">Models on sale</div>
            </div>
            <div className="rounded-lg bg-surface p-2">
              <div className="font-heading text-lg font-bold">{formatMoney(burn)}</div>
              <div className="text-muted-foreground">Fixed costs/mo</div>
            </div>
          </div>
        </div>
      </Panel>

      {chart.length > 1 && (
        <Panel title="Revenue & profit">
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="prof" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <Tooltip
                  contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => formatMoney(Number(v))}
                />
                <Area type="monotone" dataKey="revenue" stroke="var(--primary)" fill="url(#rev)" strokeWidth={2} name="Revenue" />
                <Area type="monotone" dataKey="profit" stroke="var(--accent)" fill="url(#prof)" strokeWidth={2} name="Profit" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      )}

      {bestSeller && (
        <Panel title="Best seller" action={<Pill tone="ev">{formatNumber(bestSeller.lastMonthSales)} / mo</Pill>}>
          <BikeSprite category={bestSeller.category} paint={bestSeller.paint} accent={bestSeller.accent} finish={bestSeller.finish} size="md" />
          <div className="mt-3 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-heading text-xl font-bold uppercase">{bestSeller.name}</span>
              <span className="text-xs text-muted-foreground">
                {formatMoney(bestSeller.price)} · review {bestSeller.review?.overall.toFixed(1) ?? '—'}/10
              </span>
            </div>
            <GButton size="sm" variant="secondary" onClick={() => setScreen('market')}>
              Details
            </GButton>
          </div>
        </Panel>
      )}

      <Panel title="In development">
        {developing.length === 0 ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">Nothing on the drawing board.</p>
            <div className="grid grid-cols-2 gap-2">
              <GButton
                size="sm"
                variant="secondary"
                onClick={() => {
                  setDesignTarget({ kind: 'engine' })
                  setScreen('design')
                }}
              >
                New engine
              </GButton>
              <GButton
                size="sm"
                onClick={() => {
                  setDesignTarget({ kind: 'bike' })
                  setScreen('design')
                }}
              >
                New bike
              </GButton>
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {developing.map((d) => (
              <li key={d.kind + d.name} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2">
                <div className="flex items-center gap-2">
                  <Pill>{d.kind}</Pill>
                  <span className="font-semibold">{d.name}</span>
                </div>
                <span className="text-xs text-muted-foreground tabular-nums">{d.left} mo left</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Research" action={unlockable > 0 ? <Pill tone="primary">{unlockable} available</Pill> : undefined}>
        {game.researchQueue ? (
          <StatBar
            label={TECH_MAP[game.researchQueue.techId].name}
            value={game.researchQueue.totalMonths - game.researchQueue.monthsLeft}
            max={game.researchQueue.totalMonths}
            suffix={` / ${game.researchQueue.totalMonths} mo`}
            tone="ev"
          />
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">No active project. {game.researchPoints} RP banked.</p>
            <GButton size="sm" variant="secondary" onClick={() => setScreen('research')}>
              Open R&D
            </GButton>
          </div>
        )}
      </Panel>

      <Panel title="Latest news" action={<GButton size="sm" variant="ghost" onClick={() => setScreen('news')}>All</GButton>}>
        <ul className="flex flex-col gap-2">
          {game.news.slice(0, 4).map((n) => (
            <li key={n.id} className="flex gap-2 text-sm">
              <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                {MONTH_NAMES[n.month - 1]} {String(n.year).slice(2)}
              </span>
              <span className={n.kind === 'bad' ? 'text-destructive' : n.kind === 'good' || n.kind === 'award' ? 'text-accent' : 'text-foreground/90'}>{n.text}</span>
            </li>
          ))}
        </ul>
      </Panel>

      {companyLevelFor(game) > game.company.level && <p className="text-center text-xs text-accent">Promotion pending at month end.</p>}
    </>
  )
}
