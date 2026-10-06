'use client'

import { AnimatedNumber } from '../motion'
import { formatMoney } from '@/lib/game/sim/tick'
import { CUSTOMER_GROUPS } from '@/lib/game/data/world'
import type { BikeStats } from '@/lib/game/types'
import { CashIcon, Pill, StatBar } from '../ui'
import { cn } from '@/lib/utils'

export function DesignerSpecs({ stats, suggested, isEv, isTrim, className }: { stats: BikeStats; suggested: number; isEv: boolean; isTrim: boolean; className?: string }) {
  const appeal = Object.entries(stats.appeal)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
  const margin = Math.round(((suggested - stats.unitCost) / Math.max(1, suggested)) * 100)

  return (
    <aside className={cn('glass flex flex-col gap-3 rounded-3xl p-4', className)} aria-label="Design specifications">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-[11px] uppercase tracking-widest text-foreground/60">Overall</span>
          <span className="font-display text-5xl leading-none tabular-nums text-foreground">
            <AnimatedNumber value={stats.overall} />
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-right">
          <QuickStat label="km/h" value={<AnimatedNumber value={stats.topSpeed} />} />
          <QuickStat label="0-100" value={<AnimatedNumber value={stats.accel} format={(v) => v.toFixed(1)} />} />
          <QuickStat label="kg" value={<AnimatedNumber value={stats.weight} />} />
        </div>
      </div>

      <div className="glass-inset grid grid-cols-1 gap-x-4 gap-y-1.5 rounded-2xl p-3">
        <StatBar label="Handling" value={stats.handling} compact />
        <StatBar label="Comfort" value={stats.comfort} compact />
        <StatBar label="Braking" value={stats.braking} compact />
        <StatBar label="Reliability" value={stats.reliability} tone={stats.reliability < 50 ? 'danger' : 'primary'} compact />
        <StatBar label="Style" value={stats.style} tone="ev" compact />
        <StatBar label="Tech" value={stats.tech} tone="ev" compact />
        <StatBar label="Safety" value={stats.safety} tone="muted" compact />
        <StatBar
          label={isEv ? 'Range' : 'Economy'}
          value={isEv ? Math.min(100, stats.range / 4) : Math.min(100, stats.economy * 1.6)}
          suffix={isEv ? ` ${stats.range} km` : ` ${stats.economy} km/l`}
          tone="muted"
          compact
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] uppercase tracking-wider text-foreground/60">Appeals to</span>
        {appeal.map(([g, v]) => (
          <Pill key={g} tone={v > 60 ? 'ev' : 'muted'}>
            {CUSTOMER_GROUPS[g as keyof typeof CUSTOMER_GROUPS].name} {Math.round(v)}
          </Pill>
        ))}
      </div>

      <dl className="glass-inset flex flex-col gap-1.5 rounded-2xl p-3 text-[13px]">
        <Row label="Unit cost" value={<AnimatedNumber value={stats.unitCost} format={formatMoney} />} />
        <Row label="Fair price" value={<AnimatedNumber value={suggested} format={formatMoney} />} sub={`${margin}% margin`} good={margin >= 20} />
        <Row label="Development" value={<AnimatedNumber value={stats.devCost} format={formatMoney} />} sub={`${stats.devMonths} mo${isTrim ? ' · trim' : ''}`} />
      </dl>
    </aside>
  )
}

function QuickStat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col items-end">
      <span className="text-lg leading-none font-semibold tabular-nums">{value}</span>
      <span className="text-[10px] uppercase tracking-wider text-foreground/60">{label}</span>
    </div>
  )
}

function Row({ label, value, sub, good }: { label: string; value: React.ReactNode; sub?: string; good?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-foreground/70">{label}</dt>
      <dd className="flex items-center gap-2 tabular-nums">
        {sub && <span className={cn('text-[11px]', good === undefined ? 'text-foreground/60' : good ? 'text-accent' : 'text-warning')}>{sub}</span>}
        <span className="flex items-center gap-1.5 font-semibold">
          <CashIcon className="size-3.5" /> {value}
        </span>
      </dd>
    </div>
  )
}
