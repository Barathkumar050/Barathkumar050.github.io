'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useGame } from '@/lib/game/store'
import { formatMoney, monthlyResearchPoints } from '@/lib/game/sim/tick'
import { TECHS, TECH_CATEGORIES, TECH_MAP, type TechCategory, type TechDef } from '@/lib/game/data/tech'
import { CashIcon, GButton, Pill, RpIcon, StatBar } from '../ui'
import { AnimatedNumber } from '../motion'
import { sfx } from '@/lib/game/audio'
import { cn } from '@/lib/utils'
import { Check, Cog, Cpu, Disc3, Factory, Flag, Frame, Layers, Lock, MoveVertical, Wind, Zap } from 'lucide-react'

type Status = 'done' | 'active' | 'available' | 'locked' | 'future'

const CAT_ICONS: Record<TechCategory, ReactNode> = {
  engine: <Cog className="size-5" />,
  chassis: <Frame className="size-5" />,
  suspension: <MoveVertical className="size-5" />,
  brakes: <Disc3 className="size-5" />,
  electronics: <Cpu className="size-5" />,
  aero: <Wind className="size-5" />,
  materials: <Layers className="size-5" />,
  manufacturing: <Factory className="size-5" />,
  electric: <Zap className="size-5" />,
  racing: <Flag className="size-5" />,
}

const CATS = Object.keys(TECH_CATEGORIES) as TechCategory[]

function depthOf(id: string, memo = new Map<string, number>()): number {
  const hit = memo.get(id)
  if (hit !== undefined) return hit
  const t = TECH_MAP[id]
  const d = t.prereqs.length === 0 ? 0 : 1 + Math.max(...t.prereqs.map((p) => depthOf(p, memo)))
  memo.set(id, d)
  return d
}

export function ResearchScreen() {
  const game = useGame((s) => s.game)!
  const startResearch = useGame((s) => s.startResearch)
  const cancelResearch = useGame((s) => s.cancelResearch)
  const showToast = useGame((s) => s.showToast)
  const setScreen = useGame((s) => s.setScreen)
  const [cat, setCat] = useState<TechCategory>('engine')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const status = (id: string): Status => {
    const t = TECH_MAP[id]
    if (game.unlockedTech.includes(id)) return 'done'
    if (game.researchQueue?.techId === id) return 'active'
    if (game.year < t.year) return 'future'
    if (t.prereqs.some((p) => !game.unlockedTech.includes(p))) return 'locked'
    return 'available'
  }

  const tiers = useMemo(() => {
    const memo = new Map<string, number>()
    const inCat = TECHS.filter((t) => t.category === cat)
    const grouped = new Map<number, TechDef[]>()
    for (const t of inCat) {
      const d = depthOf(t.id, memo)
      grouped.set(d, [...(grouped.get(d) ?? []), t])
    }
    return [...grouped.entries()].sort((a, b) => a[0] - b[0]).map(([, list]) => list.sort((a, b) => a.year - b.year))
  }, [cat])

  const selected = selectedId ? TECH_MAP[selectedId] : null
  const current = game.researchQueue ? TECH_MAP[game.researchQueue.techId] : null
  const catProgress = (c: TechCategory) => {
    const all = TECHS.filter((t) => t.category === c)
    return { done: all.filter((t) => game.unlockedTech.includes(t.id)).length, total: all.length }
  }

  const research = (t: TechDef) => {
    const err = startResearch(t.id)
    if (err) {
      sfx.error()
      showToast(err)
    } else {
      sfx.confirm()
      setSelectedId(null)
    }
  }

  return (
    <div className="-m-4 flex min-h-full flex-col gap-3 p-3 sm:-m-5 sm:p-4 lg:h-[calc(100%+2.5rem)] lg:min-h-0">
      <div className="flex flex-wrap items-stretch gap-2">
        <div className="glass flex items-center gap-3 rounded-2xl px-4 py-2">
          <RpIcon className="size-6" />
          <div className="flex flex-col leading-tight">
            <span className="font-display text-2xl tabular-nums">
              <AnimatedNumber value={game.researchPoints} />
            </span>
            <span className="text-[11px] text-foreground/60">+{monthlyResearchPoints(game)} RP / month</span>
          </div>
        </div>
        <div className="glass flex items-center gap-3 rounded-2xl px-4 py-2">
          <div className="flex flex-col leading-tight">
            <span className="font-display text-2xl tabular-nums">{game.staff.engineers}</span>
            <span className="text-[11px] text-foreground/60">engineers · skill {game.staff.engineerSkill.toFixed(1)}</span>
          </div>
          {game.staff.engineers < 4 && (
            <GButton size="sm" variant="secondary" onClick={() => setScreen('company')}>
              Hire
            </GButton>
          )}
        </div>
        <div className="glass flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-2">
          {current && game.researchQueue ? (
            <>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-foreground/60">
                  <span className="size-2 animate-pulse rounded-full bg-accent" /> Researching
                </span>
                <span className="truncate font-display text-lg leading-none">{current.name}</span>
                <StatBar label="" value={game.researchQueue.totalMonths - game.researchQueue.monthsLeft} max={game.researchQueue.totalMonths} suffix={` / ${game.researchQueue.totalMonths} mo`} tone="ev" compact />
              </div>
              <GButton size="sm" variant="ghost" onClick={cancelResearch}>
                Cancel
              </GButton>
            </>
          ) : (
            <span className="text-sm text-foreground/70">No active project. Pick a hex to start — one project runs at a time.</span>
          )}
        </div>
      </div>

      <div role="tablist" aria-label="Technology branches" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none">
        {CATS.map((c) => {
          const active = c === cat
          const p = catProgress(c)
          return (
            <button
              key={c}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => {
                sfx.tap()
                setCat(c)
                setSelectedId(null)
              }}
              className={cn('flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors', active ? 'glass-strong text-foreground' : 'glass text-foreground/70 hover:text-foreground')}
            >
              {CAT_ICONS[c]}
              {TECH_CATEGORIES[c].name}
              <span className={cn('rounded-md px-1.5 text-[11px] tabular-nums', p.done === p.total ? 'money-fill' : 'bg-black/25')}>
                {p.done}/{p.total}
              </span>
            </button>
          )
        })}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
        <div className="glass relative min-h-0 flex-1 overflow-auto rounded-3xl p-4 scrollbar-none">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={cat} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="flex min-h-full flex-col items-center justify-center gap-1">
              {tiers.map((tier, ti) => (
                <div key={ti} className="flex flex-col items-center">
                  {ti > 0 && (
                    <div className="flex h-7 items-center" aria-hidden>
                      <span className="h-full w-0.5 rounded-full bg-white/25" />
                    </div>
                  )}
                  <div className={cn('flex flex-wrap justify-center gap-3', ti % 2 === 1 && 'px-8')}>
                    {tier.map((t, i) => (
                      <HexNode key={t.id} tech={t} status={status(t.id)} selected={selectedId === t.id} index={i} icon={CAT_ICONS[t.category]} onSelect={() => setSelectedId(t.id)} />
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <aside className="glass flex flex-col gap-3 rounded-3xl p-4 lg:w-80 lg:shrink-0 lg:overflow-y-auto lg:scrollbar-none" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {selected ? (
              <motion.div key={selected.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.18 }} className="flex flex-col gap-3">
                <TechDetail tech={selected} status={status(selected.id)} game={game} onResearch={() => research(selected)} />
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
                <div className="hex glass-inset flex size-20 items-center justify-center text-foreground/60">{CAT_ICONS[cat]}</div>
                <p className="font-display text-xl uppercase">{TECH_CATEGORIES[cat].name}</p>
                <p className="max-w-[16rem] text-sm text-foreground/70">Select a technology to see what it unlocks and what it costs. Green hexes are yours; dim ones need a prerequisite first.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </div>
  )
}

function HexNode({ tech, status, selected, index, icon, onSelect }: { tech: TechDef; status: Status; selected: boolean; index: number; icon: ReactNode; onSelect: () => void }) {
  const dim = status === 'locked' || status === 'future'
  return (
    <motion.button
      type="button"
      aria-label={`${tech.name}, ${status}`}
      aria-pressed={selected}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index * 0.04, 0.3), type: 'spring', stiffness: 380, damping: 24 }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => {
        sfx.tap()
        onSelect()
      }}
      className="group relative flex h-[7.25rem] w-[6.5rem] shrink-0 items-center justify-center"
    >
      <span
        aria-hidden
        className={cn('hex absolute inset-0 transition-colors', selected ? 'bg-white' : status === 'done' ? 'bg-accent' : status === 'active' ? 'bg-white/70' : 'bg-white/35')}
      />
      <span
        aria-hidden
        className={cn(
          'hex absolute inset-[3px] transition-colors',
          status === 'done' ? 'money-fill' : status === 'active' ? 'bg-primary' : status === 'available' ? 'bg-[rgba(30,80,190,0.95)] group-hover:bg-[rgba(45,100,215,0.98)]' : 'bg-[rgba(10,30,80,0.92)]',
        )}
      />
      {status === 'active' && <span aria-hidden className="hex absolute inset-0 animate-pulse bg-white/40" />}
      <span className={cn('relative flex flex-col items-center gap-1 px-2 text-center', dim && 'opacity-60')}>
        <span className={cn('flex size-8 items-center justify-center rounded-full', status === 'done' ? 'bg-black/20' : 'bg-white/15')}>
          {status === 'done' ? <Check className="size-5" /> : dim ? <Lock className="size-4" /> : icon}
        </span>
        <span className="line-clamp-2 text-[10.5px] leading-tight font-semibold">{tech.name}</span>
        {status === 'future' && <span className="text-[9px] text-foreground/70">{tech.year}</span>}
      </span>
    </motion.button>
  )
}

function TechDetail({ tech, status, game, onResearch }: { tech: TechDef; status: Status; game: NonNullable<ReturnType<typeof useGame.getState>['game']>; onResearch: () => void }) {
  const needRp = Math.max(0, tech.rp - game.researchPoints)
  const needCash = Math.max(0, tech.cost - game.cash)
  const busy = !!game.researchQueue
  const missing = tech.prereqs.filter((p) => !game.unlockedTech.includes(p))
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <span className="text-[11px] uppercase tracking-widest text-foreground/60">{TECH_CATEGORIES[tech.category].name}</span>
          <h2 className="font-display text-2xl leading-tight uppercase">{tech.name}</h2>
        </div>
        {status === 'done' && <Pill tone="ev">Owned</Pill>}
        {status === 'active' && <Pill tone="primary">In progress</Pill>}
        {status === 'future' && <Pill tone="warning">From {tech.year}</Pill>}
      </div>
      <p className="text-sm leading-relaxed text-foreground/80">{tech.description}</p>
      <div className="glass-inset flex flex-col gap-1 rounded-2xl p-3">
        <span className="text-[11px] uppercase tracking-widest text-foreground/60">Unlocks</span>
        <span className="text-sm font-medium">{tech.unlocks}</span>
      </div>
      {status !== 'done' && (
        <dl className="glass-inset grid grid-cols-3 gap-2 rounded-2xl p-3 text-center">
          <div className="flex flex-col">
            <dt className="text-[10px] uppercase tracking-wider text-foreground/60">Points</dt>
            <dd className={cn('flex items-center justify-center gap-1 font-semibold tabular-nums', needRp > 0 && 'text-warning')}>
              <RpIcon className="size-3.5" /> {tech.rp}
            </dd>
          </div>
          <div className="flex flex-col">
            <dt className="text-[10px] uppercase tracking-wider text-foreground/60">Cash</dt>
            <dd className={cn('flex items-center justify-center gap-1 font-semibold tabular-nums', needCash > 0 && 'text-warning')}>
              <CashIcon className="h-3 w-4" /> {formatMoney(tech.cost)}
            </dd>
          </div>
          <div className="flex flex-col">
            <dt className="text-[10px] uppercase tracking-wider text-foreground/60">Time</dt>
            <dd className="font-semibold tabular-nums">{tech.months} mo</dd>
          </div>
        </dl>
      )}
      {missing.length > 0 && (
        <p className="flex items-start gap-1.5 text-xs text-gold">
          <Lock className="mt-0.5 size-3.5 shrink-0" /> Requires {missing.map((p) => TECH_MAP[p].name).join(', ')}
        </p>
      )}
      {status === 'available' && (
        <GButton block size="lg" disabled={busy || needRp > 0 || needCash > 0} onClick={onResearch}>
          {busy ? 'Lab is busy' : needRp > 0 ? `Need ${needRp} more RP` : needCash > 0 ? 'Not enough cash' : 'Start research'}
        </GButton>
      )}
    </>
  )
}
