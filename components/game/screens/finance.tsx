'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game/store'
import { formatMoney, LOAN_RATE, MONTH_NAMES, monthlySalaries } from '@/lib/game/sim/tick'
import { GButton, Panel, SectionTitle, Slider, Stat } from '../ui'
import { sfx } from '@/lib/game/audio'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, Cell } from 'recharts'

export function FinanceScreen() {
  const game = useGame((s) => s.game)!
  const takeLoan = useGame((s) => s.takeLoan)
  const repayLoan = useGame((s) => s.repayLoan)
  const showToast = useGame((s) => s.showToast)
  const [loanAmt, setLoanAmt] = useState(100000)

  const last = game.history[game.history.length - 1]
  const last12 = game.history.slice(-12)
  const sum = (k: keyof (typeof last12)[number]) => last12.reduce((a, h) => a + (h[k] as number), 0)
  const creditLimit = 500000 + game.company.level * 750000 + game.lifetime.revenue * 0.05
  const salaries = monthlySalaries(game)
  const chart = game.history.slice(-18).map((h) => ({ label: `${MONTH_NAMES[h.month - 1].slice(0, 1)}`, profit: h.profit }))

  const rows: { label: string; value: number; kind: 'in' | 'out' }[] = last
    ? [
        { label: 'Revenue', value: last.revenue, kind: 'in' },
        { label: 'Cost of goods', value: -last.cogs, kind: 'out' },
        { label: 'Salaries', value: -last.salaries, kind: 'out' },
        { label: 'Marketing', value: -last.marketing, kind: 'out' },
        { label: 'Research', value: -last.research, kind: 'out' },
        { label: 'Factory upkeep', value: -last.upkeep, kind: 'out' },
        { label: 'Warranty & recalls', value: -last.warranty, kind: 'out' },
        { label: 'Racing', value: -last.racing, kind: 'out' },
        { label: 'Loan interest', value: -last.interest, kind: 'out' },
      ]
    : []

  return (
    <>
      <SectionTitle hint="Cash below −$250k means bankruptcy. Loans cost interest monthly but can bridge a launch.">Finance</SectionTitle>

      <div className="grid grid-cols-2 gap-2">
        <Stat label="Cash" value={formatMoney(game.cash)} tone={game.cash < 0 ? 'bad' : undefined} />
        <Stat label="Debt" value={formatMoney(game.loan)} sub={`${formatMoney(game.loan * LOAN_RATE)}/mo interest`} />
        <Stat label="Profit (12 mo)" value={formatMoney(sum('profit'))} tone={sum('profit') >= 0 ? 'good' : 'bad'} />
        <Stat label="Revenue (12 mo)" value={formatMoney(sum('revenue'))} />
      </div>

      {chart.length > 1 && (
        <Panel title="Monthly profit">
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={(v) => formatMoney(Number(v))} />
                <Bar dataKey="profit" radius={3}>
                  {chart.map((c, i) => (
                    <Cell key={i} fill={c.profit >= 0 ? 'var(--accent)' : 'var(--destructive)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      )}

      <Panel title="Last month P&L">
        {last ? (
          <dl className="flex flex-col gap-1 text-sm">
            {rows
              .filter((r) => r.value !== 0 || r.kind === 'in')
              .map((r) => (
                <div key={r.label} className="flex justify-between">
                  <dt className="text-muted-foreground">{r.label}</dt>
                  <dd className={`font-mono tabular-nums ${r.kind === 'in' ? 'text-accent' : 'text-foreground'}`}>{formatMoney(r.value)}</dd>
                </div>
              ))}
            <div className="mt-1 flex justify-between border-t border-border pt-1 font-semibold">
              <dt>Net profit</dt>
              <dd className={`font-mono tabular-nums ${last.profit >= 0 ? 'text-accent' : 'text-destructive'}`}>{formatMoney(last.profit)}</dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">
            No month closed yet. Fixed costs this month: salaries {formatMoney(salaries)} + upkeep {formatMoney(game.factory.upkeep)}.
          </p>
        )}
      </Panel>

      <Panel title="Bank">
        <div className="flex flex-col gap-3">
          <p className="text-xs text-muted-foreground">
            Credit limit {formatMoney(creditLimit)} · interest {(LOAN_RATE * 100).toFixed(2)}% per month. Grows with company level and lifetime revenue.
          </p>
          <Slider label="Amount" value={loanAmt} min={25000} max={Math.max(25000, Math.round(creditLimit / 25000) * 25000)} step={25000} onChange={setLoanAmt} format={(v) => formatMoney(v)} />
          <div className="grid grid-cols-2 gap-2">
            <GButton
              disabled={game.loan + loanAmt > creditLimit}
              onClick={() => {
                const err = takeLoan(loanAmt)
                if (err) {
                  sfx.error()
                  showToast(err)
                } else sfx.cash()
              }}
            >
              Borrow
            </GButton>
            <GButton variant="secondary" disabled={game.loan <= 0 || game.cash <= 0} onClick={() => repayLoan(loanAmt)}>
              Repay
            </GButton>
          </div>
        </div>
      </Panel>

      <Panel title="Lifetime">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Revenue</dt>
          <dd className="text-right font-mono">{formatMoney(game.lifetime.revenue)}</dd>
          <dt className="text-muted-foreground">Profit</dt>
          <dd className="text-right font-mono">{formatMoney(game.lifetime.profit)}</dd>
          <dt className="text-muted-foreground">Units sold</dt>
          <dd className="text-right font-mono">{game.lifetime.unitsSold.toLocaleString()}</dd>
          <dt className="text-muted-foreground">Models / engines</dt>
          <dd className="text-right font-mono">
            {game.lifetime.modelsCreated} / {game.lifetime.enginesCreated}
          </dd>
          <dt className="text-muted-foreground">Recalls</dt>
          <dd className="text-right font-mono">{game.lifetime.recalls}</dd>
        </dl>
      </Panel>
    </>
  )
}
