'use client'

import { useGame } from '@/lib/game/store'
import { formatMoney, monthlyResearchPoints, SALARIES } from '@/lib/game/sim/tick'
import { COMPANY_LEVELS, PHILOSOPHIES } from '@/lib/game/data/world'
import { GButton, Logo, Panel, Pill, SectionTitle, StatBar } from '../ui'
import { Minus, Plus } from 'lucide-react'

export function CompanyScreen() {
  const game = useGame((s) => s.game)!
  const setStaff = useGame((s) => s.setStaff)
  const level = COMPANY_LEVELS[game.company.level - 1]
  const next = COMPANY_LEVELS[game.company.level]
  const philo = PHILOSOPHIES[game.company.philosophy]

  const roles: { key: 'engineers' | 'designers' | 'marketers'; name: string; salary: number; skill: number; effect: string }[] = [
    { key: 'engineers', name: 'Engineers', salary: SALARIES.engineer, skill: game.staff.engineerSkill, effect: `${monthlyResearchPoints(game)} RP/mo, faster development, more reliable engines` },
    { key: 'designers', name: 'Designers', salary: SALARIES.designer, skill: game.staff.designerSkill, effect: 'Style and press appeal of new bikes' },
    { key: 'marketers', name: 'Marketers', salary: SALARIES.marketer, skill: game.staff.marketerSkill, effect: 'Multiply campaign effectiveness and awareness' },
  ]

  return (
    <>
      <SectionTitle hint="Staff cost salaries every month. Skill grows slowly with experience.">Company</SectionTitle>

      <Panel>
        <div className="flex items-center gap-4">
          <Logo shape={game.company.logoShape} color={game.company.logoColor} size={64} />
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-heading text-2xl font-bold uppercase leading-none">{game.company.name}</span>
            <span className="text-xs text-muted-foreground">
              {game.company.country} · founded {game.company.founded}
            </span>
            <div className="mt-1 flex gap-1">
              <Pill tone="primary">{level.name}</Pill>
              <Pill>{philo.name}</Pill>
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {philo.description} <span className="text-foreground/80">{philo.bonus}.</span>
        </p>
      </Panel>

      <Panel title="Growth">
        <div className="flex flex-col gap-3">
          <StatBar label="Reputation" value={game.reputation} />
          <StatBar label="Reliability reputation" value={game.reliabilityRep} tone="ev" hint="Separate from brand reputation. Hurt by recalls and failures; buyers in every segment care." />
          {next ? (
            <>
              <StatBar label={`Lifetime sales → ${next.name}`} value={Math.min(game.lifetime.unitsSold, next.minSales)} max={next.minSales} tone="muted" />
              <p className="text-xs text-muted-foreground">
                {next.name} needs {next.minSales.toLocaleString()} lifetime sales and reputation {next.minRep}. Unlocks {next.slots} model slots and {next.lines} production lines.
              </p>
            </>
          ) : (
            <p className="text-xs text-accent">You are the industry&apos;s technology leader.</p>
          )}
        </div>
      </Panel>

      <Panel title="Staff">
        <ul className="flex flex-col gap-3">
          {roles.map((r) => {
            const count = game.staff[r.key]
            return (
              <li key={r.key} className="flex flex-col gap-2 rounded-xl bg-surface p-3">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-heading text-base font-bold uppercase">{r.name}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {formatMoney(r.salary)}/mo each · skill {r.skill.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GButton size="sm" variant="secondary" aria-label={`Fire ${r.name}`} disabled={count <= 0} onClick={() => setStaff(r.key, count - 1)}>
                      <Minus className="size-4" />
                    </GButton>
                    <span className="w-8 text-center font-heading text-xl font-bold tabular-nums">{count}</span>
                    <GButton size="sm" variant="secondary" aria-label={`Hire ${r.name}`} onClick={() => setStaff(r.key, count + 1)}>
                      <Plus className="size-4" />
                    </GButton>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{r.effect}</p>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          Payroll incl. {game.factory.workers} factory workers: <span className="text-foreground">{formatMoney(game.staff.engineers * SALARIES.engineer + game.staff.designers * SALARIES.designer + game.staff.marketers * SALARIES.marketer + game.factory.workers * SALARIES.worker)}/mo</span>
        </p>
      </Panel>

      <Panel title="Level ladder">
        <ol className="flex flex-col gap-1">
          {COMPANY_LEVELS.map((l) => (
            <li key={l.level} className={`flex items-center justify-between rounded-md px-2 py-1 text-sm ${l.level === game.company.level ? 'bg-primary/15 text-primary' : l.level < game.company.level ? 'text-muted-foreground line-through' : 'text-foreground/80'}`}>
              <span>
                {l.level}. {l.name}
              </span>
              <span className="font-mono text-xs">
                {l.minSales.toLocaleString()} sold · rep {l.minRep}
              </span>
            </li>
          ))}
        </ol>
      </Panel>
    </>
  )
}
