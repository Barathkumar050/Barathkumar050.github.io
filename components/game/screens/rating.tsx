'use client'

import { useMemo, useState } from 'react'
import { useGame } from '@/lib/game/store'
import { formatMoneyShort } from '@/lib/game/sim/tick'
import { CashIcon, CompanyLogo, Logo, Segmented } from '../ui'
import { motion } from 'motion/react'
import { cn } from '@/lib/utils'

type Metric = 'value' | 'share' | 'reputation'

export function RatingScreen() {
  const game = useGame((s) => s.game)!
  const [metric, setMetric] = useState<Metric>('value')
  const last = game.history[game.history.length - 1]

  const rows = useMemo(() => {
    const mine = {
      id: 'me',
      name: game.company.name,
      value: Math.max(0, game.cash + game.lifetime.revenue * 0.6 + game.reputation * 50000),
      share: (last?.marketShare ?? 0) * 100,
      reputation: game.reputation,
      me: true,
      color: game.company.logoColor,
    }
    const others = game.competitors
      .filter((c) => c.alive)
      .map((c) => ({ id: c.id, name: c.name, value: c.cash, share: c.marketShare * 100, reputation: c.reputation, me: false, color: c.color }))
    return [...others, mine].sort((a, b) => b[metric] - a[metric])
  }, [game, last, metric])

  const max = Math.max(...rows.map((r) => r[metric]), 1)
  const fmt = (v: number) => (metric === 'value' ? formatMoneyShort(v) : metric === 'share' ? `${v.toFixed(1)}%` : Math.round(v).toString())
  const myRank = rows.findIndex((r) => r.me) + 1
  const ticks = 5

  return (
    <>
      <div className="glass flex items-center justify-center rounded-xl py-2 text-[15px] font-medium">Company</div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          options={[
            { id: 'value', label: 'Company value' },
            { id: 'share', label: 'Market share' },
            { id: 'reputation', label: 'Reputation' },
          ]}
          value={metric}
          onChange={setMetric}
        />
        <span className="text-sm text-muted-foreground">
          You are <span className="font-semibold text-foreground">#{myRank}</span> of {rows.length}
        </span>
      </div>

      <section aria-label="Company ranking chart" className="glass-inset flex min-h-0 flex-1 flex-col rounded-2xl p-4">
        <span className="text-[11px] tracking-wider text-muted-foreground uppercase">Current state</span>
        <div className="mt-2 flex min-h-72 flex-1 gap-3">
          <div className="flex w-16 flex-col justify-between py-1 text-[12px] text-foreground/80 tabular-nums">
            {Array.from({ length: ticks + 1 }, (_, i) => (
              <span key={i} className="flex items-center gap-1">
                {metric === 'value' && <CashIcon className="h-2.5 w-3.5" />}
                {fmt((max * (ticks - i)) / ticks)}
              </span>
            ))}
          </div>
          <div className="relative flex flex-1 items-end gap-2 sm:gap-4">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col justify-between py-1">
              {Array.from({ length: ticks + 1 }, (_, i) => (
                <span key={i} className="border-t border-white/12" />
              ))}
            </div>
            {rows.map((r, i) => {
              const pct = (r[metric] / max) * 100
              return (
                <div key={r.id} className="relative flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(2, pct)}%` }}
                    transition={{ type: 'spring', stiffness: 160, damping: 22, delay: i * 0.05 }}
                    className={cn('relative w-full max-w-10 rounded-t-md', r.me ? 'gold-fill' : 'money-fill')}
                  >
                    <span className="absolute inset-x-0 top-0 h-1.5 rounded-t-md bg-white/50" />
                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 + i * 0.05 }} className="absolute -top-5 left-1/2 -translate-x-1/2 text-[11px] font-semibold whitespace-nowrap tabular-nums">
                      {fmt(r[metric])}
                    </motion.span>
                  </motion.div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="mt-2 flex gap-2 pl-[4.75rem] sm:gap-4">
          {rows.map((r) => (
            <div key={r.id} className={cn('flex min-w-0 flex-1 flex-col items-center gap-1 text-center text-[11px] leading-tight', r.me ? 'font-semibold text-gold' : 'text-foreground/80')}>
              {r.me ? <CompanyLogo size={20} /> : <Logo shape={r.name.length % 6} color={r.color} initial={r.name[0]} size={20} />}
              <span className="w-full truncate">{r.name}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
