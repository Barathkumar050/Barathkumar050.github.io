'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game/store'
import { formatMoney, monthlyResearchPoints } from '@/lib/game/sim/tick'
import { TECHS, TECH_CATEGORIES, TECH_MAP, type TechCategory } from '@/lib/game/data/tech'
import { GButton, Panel, Pill, SectionTitle, Segmented, Stat, StatBar } from '../ui'
import { sfx } from '@/lib/game/audio'
import { cn } from '@/lib/utils'
import { Check, Lock } from 'lucide-react'

export function ResearchScreen() {
  const game = useGame((s) => s.game)!
  const startResearch = useGame((s) => s.startResearch)
  const cancelResearch = useGame((s) => s.cancelResearch)
  const showToast = useGame((s) => s.showToast)
  const setScreen = useGame((s) => s.setScreen)
  const [cat, setCat] = useState<TechCategory | 'all'>('all')

  const visible = TECHS.filter((t) => cat === 'all' || t.category === cat)
  const status = (id: string) => {
    const t = TECH_MAP[id]
    if (game.unlockedTech.includes(id)) return 'done' as const
    if (game.researchQueue?.techId === id) return 'active' as const
    if (game.year < t.year) return 'future' as const
    if (t.prereqs.some((p) => !game.unlockedTech.includes(p))) return 'locked' as const
    return 'available' as const
  }
  const order = { active: 0, available: 1, locked: 2, future: 3, done: 4 }
  const sorted = [...visible].sort((a, b) => order[status(a.id)] - order[status(b.id)] || a.year - b.year)
  const current = game.researchQueue ? TECH_MAP[game.researchQueue.techId] : null

  return (
    <>
      <SectionTitle hint="Research points come from engineers. Spend them plus cash to unlock parts, factory upgrades and racing.">Research & Development</SectionTitle>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Points" value={game.researchPoints} sub={`+${monthlyResearchPoints(game)}/mo`} />
        <Stat label="Engineers" value={game.staff.engineers} sub={`skill ${game.staff.engineerSkill.toFixed(1)}`} />
        <Stat label="Unlocked" value={`${game.unlockedTech.length}/${TECHS.length}`} />
      </div>

      {current && game.researchQueue ? (
        <Panel title="In progress" action={<GButton size="sm" variant="ghost" onClick={cancelResearch}>Cancel (50% RP back)</GButton>}>
          <div className="flex flex-col gap-2">
            <span className="font-heading text-xl font-bold uppercase">{current.name}</span>
            <StatBar label="Progress" value={game.researchQueue.totalMonths - game.researchQueue.monthsLeft} max={game.researchQueue.totalMonths} suffix={` / ${game.researchQueue.totalMonths} mo`} tone="ev" />
            <p className="text-xs text-muted-foreground">{current.unlocks}</p>
          </div>
        </Panel>
      ) : (
        <div className="rounded-xl border border-dashed border-primary/40 bg-primary/5 p-3 text-sm">
          No active project. Pick one below — only one runs at a time. {game.staff.engineers < 4 && (
            <button type="button" className="text-primary underline" onClick={() => setScreen('company')}>
              Hire more engineers
            </button>
          )}
        </div>
      )}

      <Segmented
        options={[{ id: 'all' as const, label: 'All' }, ...(Object.keys(TECH_CATEGORIES) as TechCategory[]).map((c) => ({ id: c, label: TECH_CATEGORIES[c].name }))]}
        value={cat}
        onChange={setCat}
      />

      <ul className="flex flex-col gap-2">
        {sorted.map((t) => {
          const st = status(t.id)
          const affordable = game.researchPoints >= t.rp && game.cash >= t.cost
          return (
            <li key={t.id} className={cn('flex flex-col gap-2 rounded-xl border p-3', st === 'done' ? 'border-accent/30 bg-accent/5' : st === 'active' ? 'border-primary bg-primary/10' : 'border-border bg-card', (st === 'locked' || st === 'future') && 'opacity-60')}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col">
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-base font-bold uppercase leading-tight">{t.name}</span>
                    {st === 'done' && <Check className="size-4 text-accent" />}
                    {(st === 'locked' || st === 'future') && <Lock className="size-3.5 text-muted-foreground" />}
                  </div>
                  <span className="text-xs text-muted-foreground">{t.description}</span>
                </div>
                <Pill>{TECH_CATEGORIES[t.category].name}</Pill>
              </div>
              <p className="text-xs text-foreground/80">Unlocks: {t.unlocks}</p>
              {st !== 'done' && (
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    {t.rp} RP · {formatMoney(t.cost)} · {t.months} mo{st === 'future' ? ` · from ${t.year}` : ''}
                  </span>
                  {st === 'available' && (
                    <GButton
                      size="sm"
                      disabled={!!game.researchQueue || !affordable}
                      onClick={() => {
                        const err = startResearch(t.id)
                        if (err) {
                          sfx.error()
                          showToast(err)
                        } else sfx.confirm()
                      }}
                    >
                      {game.researchQueue ? 'Busy' : affordable ? 'Research' : game.researchPoints < t.rp ? `Need ${t.rp - game.researchPoints} RP` : 'No cash'}
                    </GButton>
                  )}
                  {st === 'locked' && <span className="text-xs text-warning">Needs: {t.prereqs.filter((p) => !game.unlockedTech.includes(p)).map((p) => TECH_MAP[p].name).join(', ')}</span>}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
