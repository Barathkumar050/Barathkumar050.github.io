'use client'

import dynamic from 'next/dynamic'
import { useGame } from '@/lib/game/store'
import { formatMoney, formatNumber, monthlySalaries, monthlyResearchPoints, companyLevelFor, dealersOf } from '@/lib/game/sim/tick'
import { CATEGORY_MAP, COMPANY_LEVELS, REGIONS } from '@/lib/game/data/world'
import { TECH_MAP } from '@/lib/game/data/tech'
import { bikeToSpec } from '@/lib/game/spec'
import { GButton, Panel, Pill, SectionTitle, StatBar } from '../ui'
import { AnimatedNumber, Item, Stagger, PulseDot } from '../motion'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { MONTH_NAMES } from '@/lib/game/sim/tick'
import { motion } from 'motion/react'
import { Bike, Cog, FlaskConical, Megaphone, Store, TrendingDown, TrendingUp, Trophy, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils'

const Bike3D = dynamic(() => import('../design/bike-3d').then((m) => m.Bike3D), { ssr: false })

export function Dashboard() {
  const game = useGame((s) => s.game)!
  const setScreen = useGame((s) => s.setScreen)
  const setDesignTarget = useGame((s) => s.setDesignTarget)

  const last = game.history[game.history.length - 1]
  const prev = game.history[game.history.length - 2]
  const level = COMPANY_LEVELS[game.company.level - 1]
  const nextLevel = COMPANY_LEVELS[game.company.level]
  const inProduction = game.bikes.filter((b) => b.status === 'production')
  const developing = [
    ...game.engines.filter((e) => e.status === 'developing').map((e) => ({ kind: 'Engine', name: e.name, left: e.devMonthsLeft, total: e.stats.devMonths })),
    ...game.bikes.filter((b) => b.status === 'developing').map((b) => ({ kind: 'Bike', name: b.name, left: b.devMonthsLeft, total: b.stats.devMonths })),
  ]
  const burn = monthlySalaries(game) + game.factory.upkeep
  const chart = game.history.slice(-24).map((h) => ({ label: `${MONTH_NAMES[h.month - 1].slice(0, 1)}${String(h.year).slice(2)}`, revenue: h.revenue, profit: h.profit }))
  const flagship = [...inProduction].sort((a, b) => b.lastMonthSales - a.lastMonthSales)[0] ?? game.bikes.find((b) => b.status === 'developing')
  const flagshipEngine = flagship ? game.engines.find((e) => e.id === flagship.engineId) : undefined
  const dealers = dealersOf(game)
  const dealerCount = REGIONS.reduce((n, r) => n + dealers[r.id], 0)

  const alerts: { text: string; screen: Parameters<typeof setScreen>[0] }[] = []
  if (game.cash < 0) alerts.push({ text: 'You are in overdraft. Take a loan or cut costs before bankruptcy at −$250k.', screen: 'finance' })
  else if (game.cash < burn * 2) alerts.push({ text: 'Cash covers less than two months of fixed costs.', screen: 'finance' })
  if (inProduction.length === 0 && developing.length === 0) alerts.push({ text: 'Nothing in development or production — the market is waiting.', screen: 'design' })
  if (!game.researchQueue && game.researchPoints > 20) alerts.push({ text: 'Research points unspent. Start a project in R&D.', screen: 'research' })
  const unlockable = Object.values(TECH_MAP).filter((t) => !game.unlockedTech.includes(t.id) && game.year >= t.year && t.prereqs.every((p) => game.unlockedTech.includes(p)) && game.researchPoints >= t.rp).length

  const trend = (key: 'revenue' | 'profit' | 'unitsSold') => (last && prev ? last[key] - prev[key] : 0)

  return (
    <Stagger className="flex flex-col gap-4">
      <Item>
        <SectionTitle hint={`${game.company.name} · ${level.name} · founded ${game.company.founded}`}>Headquarters</SectionTitle>
      </Item>

      {alerts.length > 0 && (
        <Item>
          <ul className="flex flex-col gap-1.5">
            {alerts.map((a) => (
              <li key={a.text}>
                <button type="button" onClick={() => setScreen(a.screen)} className="flex w-full items-center gap-3 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-left text-sm text-warning transition-colors hover:bg-warning/15">
                  <PulseDot className="bg-warning" />
                  <span className="flex-1">{a.text}</span>
                  <span className="font-heading text-[11px] font-semibold uppercase tracking-wider">Fix</span>
                </button>
              </li>
            ))}
          </ul>
        </Item>
      )}

      <Item className="lg:grid lg:grid-cols-5 lg:gap-4">
        <div className="relative overflow-hidden rounded-2xl border border-border lg:col-span-3">
          {flagship ? (
            <>
              <Bike3D spec={bikeToSpec(flagship, flagshipEngine)} interactive={false} className="h-64 w-full sm:h-72" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-background/90 to-transparent p-4">
                <div className="flex flex-col">
                  <span className="text-[11px] uppercase tracking-widest text-muted-foreground">{flagship.status === 'production' ? 'Flagship · best seller' : 'Coming soon'}</span>
                  <span className="font-heading text-2xl font-bold uppercase leading-tight">{flagship.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {CATEGORY_MAP[flagship.category].name} · {formatMoney(flagship.price)}
                    {flagship.review ? ` · ${flagship.review.overall.toFixed(1)}/10` : ''}
                  </span>
                </div>
                {flagship.status === 'production' && (
                  <div className="flex flex-col items-end">
                    <AnimatedNumber value={flagship.lastMonthSales} className="font-heading text-3xl font-bold tabular-nums text-accent" />
                    <span className="text-[11px] uppercase tracking-widest text-muted-foreground">units / mo</span>
                  </div>
                )}
              </div>
              <button type="button" aria-label={`Open ${flagship.name}`} onClick={() => setScreen('market')} className="absolute inset-0" />
            </>
          ) : (
            <div className="flex h-full min-h-64 flex-col items-center justify-center gap-3 bg-surface p-6 text-center sm:min-h-72">
              <Bike className="size-10 text-muted-foreground" />
              <p className="max-w-xs text-sm text-muted-foreground text-pretty">Your showroom is empty. Design an engine, then a motorcycle, and watch it come to life here.</p>
              <GButton
                onClick={() => {
                  setDesignTarget({ kind: game.engines.length ? 'bike' : 'engine' })
                  setScreen('design')
                }}
              >
                {game.engines.length ? 'Design a bike' : 'Design an engine'}
              </GButton>
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 lg:col-span-2 lg:mt-0 lg:grid-cols-1">
          <Kpi label="Revenue / mo" value={last?.revenue ?? 0} format={formatMoney} delta={trend('revenue')} />
          <Kpi label="Profit / mo" value={last?.profit ?? -burn} format={formatMoney} delta={trend('profit')} tone={(last?.profit ?? -1) >= 0 ? 'good' : 'bad'} />
          <Kpi label="Units sold / mo" value={last?.unitsSold ?? 0} format={formatNumber} delta={trend('unitsSold')} sub={`${formatNumber(game.lifetime.unitsSold)} lifetime`} />
          <Kpi label="Market share" value={(last?.marketShare ?? 0) * 100} format={(v) => `${v.toFixed(1)}%`} />
        </div>
      </Item>

      <Item>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          <Quick icon={Bike} label="New bike" onClick={() => { setDesignTarget({ kind: 'bike' }); setScreen('design') }} />
          <Quick icon={Cog} label="Engine" onClick={() => { setDesignTarget({ kind: 'engine' }); setScreen('design') }} />
          <Quick icon={FlaskConical} label="R&D" badge={unlockable} onClick={() => setScreen('research')} />
          <Quick icon={Wrench} label="Factory" onClick={() => setScreen('factory')} />
          <Quick icon={Megaphone} label="Marketing" onClick={() => setScreen('market')} />
          <Quick icon={Store} label="Dealers" badge={dealerCount} onClick={() => setScreen('market')} />
          <Quick icon={Trophy} label="Racing" onClick={() => setScreen('racing')} />
          <Quick icon={TrendingUp} label="Finance" onClick={() => setScreen('finance')} />
        </div>
      </Item>

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2">
        <Item>
          <Panel title="Company" action={<Pill tone="primary">Level {game.company.level}</Pill>}>
            <div className="flex flex-col gap-3">
              <StatBar label="Reputation" value={game.reputation} hint="Grows with good reviews, sales, awards and racing. Unlocks company levels and lets you charge more." />
              {nextLevel ? (
                <div className="flex flex-col gap-1.5">
                  <StatBar label={`Sales toward ${nextLevel.name}`} value={Math.min(game.lifetime.unitsSold, nextLevel.minSales)} max={nextLevel.minSales} tone="muted" />
                  <p className="text-xs text-muted-foreground">
                    Also needs reputation {nextLevel.minRep}. Next: {nextLevel.slots} model slots, {nextLevel.lines} production lines.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-accent">Maximum company level reached.</p>
              )}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <Mini value={game.researchPoints} label={`RP (+${monthlyResearchPoints(game)}/mo)`} />
                <Mini value={`${inProduction.length}/${level.slots}`} label="Models on sale" />
                <Mini value={formatMoney(burn)} label="Fixed costs/mo" />
              </div>
            </div>
          </Panel>
        </Item>

        <Item>
          <Panel title="Revenue & profit" action={<span className="text-[11px] text-muted-foreground">last {Math.min(24, chart.length)} mo</span>}>
            {chart.length > 1 ? (
              <div className="h-40">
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
                    <Tooltip contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={(v) => formatMoney(Number(v))} />
                    <Area type="monotone" dataKey="revenue" stroke="var(--primary)" fill="url(#rev)" strokeWidth={2} name="Revenue" isAnimationActive animationDuration={700} />
                    <Area type="monotone" dataKey="profit" stroke="var(--accent)" fill="url(#prof)" strokeWidth={2} name="Profit" isAnimationActive animationDuration={700} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="flex h-40 items-center justify-center text-sm text-muted-foreground">Your first month of results will chart here.</p>
            )}
          </Panel>
        </Item>

        <Item>
          <Panel title="In development" action={developing.length > 0 ? <Pill>{developing.length} active</Pill> : undefined}>
            {developing.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing on the drawing board. Use the quick actions above to start a project.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {developing.map((d) => (
                  <li key={d.kind + d.name} className="flex flex-col gap-1.5 rounded-lg bg-surface px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Pill>{d.kind}</Pill>
                        <span className="font-semibold">{d.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground tabular-nums">{d.left} mo left</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-steel">
                      <motion.div className="h-full rounded-full bg-primary" initial={false} animate={{ width: `${Math.round(((d.total - d.left) / Math.max(1, d.total)) * 100)}%` }} transition={{ type: 'spring', stiffness: 160, damping: 24 }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </Item>

        <Item>
          <Panel title="Research" action={unlockable > 0 ? <Pill tone="primary">{unlockable} available</Pill> : undefined}>
            {game.researchQueue ? (
              <StatBar label={TECH_MAP[game.researchQueue.techId].name} value={game.researchQueue.totalMonths - game.researchQueue.monthsLeft} max={game.researchQueue.totalMonths} suffix={` / ${game.researchQueue.totalMonths} mo`} tone="ev" />
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">No active project. {game.researchPoints} RP banked.</p>
                <GButton size="sm" variant="secondary" onClick={() => setScreen('research')}>
                  Open R&D
                </GButton>
              </div>
            )}
          </Panel>
        </Item>
      </div>

      <Item>
        <Panel
          title="Latest news"
          action={
            <GButton size="sm" variant="ghost" onClick={() => setScreen('news')}>
              All
            </GButton>
          }
        >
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
      </Item>

      {companyLevelFor(game) > game.company.level && <p className="text-center text-xs text-accent">Promotion pending at month end.</p>}
    </Stagger>
  )
}

function Kpi({ label, value, format, delta = 0, sub, tone }: { label: string; value: number; format: (n: number) => string; delta?: number; sub?: string; tone?: 'good' | 'bad' }) {
  const Trend = delta >= 0 ? TrendingUp : TrendingDown
  return (
    <div className="flex flex-col gap-0.5 rounded-xl border border-border bg-card p-3">
      <span className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</span>
      <AnimatedNumber value={value} format={format} className={cn('font-heading text-xl font-bold tabular-nums', tone === 'good' && 'text-accent', tone === 'bad' && 'text-destructive')} />
      <span className="flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
        {delta !== 0 && <Trend className={cn('size-3', delta > 0 ? 'text-accent' : 'text-destructive')} />}
        {delta !== 0 ? `${delta > 0 ? '+' : ''}${format(delta)} vs last mo` : sub ?? '—'}
      </span>
    </div>
  )
}

function Quick({ icon: Icon, label, badge, onClick }: { icon: typeof Bike; label: string; badge?: number; onClick: () => void }) {
  return (
    <motion.button type="button" whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }} onClick={onClick} className="relative flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card px-1 py-3 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground">
      <Icon className="size-5" />
      <span className="font-heading text-[11px] font-semibold uppercase leading-none tracking-wide">{label}</span>
      {badge ? <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-bold text-primary-foreground">{badge}</span> : null}
    </motion.button>
  )
}

function Mini({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-lg bg-surface p-2">
      <div className="font-heading text-lg font-bold tabular-nums">{value}</div>
      <div className="text-muted-foreground">{label}</div>
    </div>
  )
}
