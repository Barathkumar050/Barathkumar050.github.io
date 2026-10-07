'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useGame } from '@/lib/game/store'
import { formatMoney } from '@/lib/game/sim/tick'
import { layoutLabel } from '@/lib/game/sim/engine'
import { COMPANY_LEVELS, CATEGORY_MAP } from '@/lib/game/data/world'
import { GButton, Pill, Segmented } from '../ui'
import { BikeStage, Scene, StageArrow } from '../design/scene'
import { EngineDesigner } from '../design/engine-designer'
import { BikeDesigner } from '../design/bike-designer'
import { BikeDetailModal } from '../bike-detail'
import { sfx } from '@/lib/game/audio'
import { Cog, Info, Plus, Sparkles, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

export function DesignScreen() {
  const game = useGame((s) => s.game)!
  const designTarget = useGame((s) => s.designTarget)
  const setDesignTarget = useGame((s) => s.setDesignTarget)
  const [tab, setTab] = useState<'bikes' | 'engines'>(designTarget?.kind === 'engine' ? 'engines' : 'bikes')
  const [detail, setDetail] = useState<string | null>(null)
  const [index, setIndex] = useState(0)

  if (designTarget?.kind === 'engine') return <EngineDesigner onClose={() => setDesignTarget(null)} />
  if (designTarget?.kind === 'bike') return <BikeDesigner baseId={designTarget.id} mode={designTarget.mode} onClose={() => setDesignTarget(null)} />

  const level = COMPANY_LEVELS[game.company.level - 1]
  const activeBikes = game.bikes.filter((b) => b.status !== 'retired')
  const current = activeBikes[Math.min(index, Math.max(0, activeBikes.length - 1))]
  const engineOf = (id: string) => game.engines.find((e) => e.id === id)

  return (
    <Scene kind="showroom" dim={0.12} className="-m-4 flex min-h-full flex-col sm:-m-5 lg:h-[calc(100%+2.5rem)] lg:min-h-0">
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col leading-tight">
            <span className="text-[11px] uppercase tracking-widest text-foreground/60">Design studio</span>
            <span className="font-heading text-lg font-bold uppercase tracking-wide">
              {tab === 'bikes' ? `Models ${activeBikes.length}/${level.slots}` : `Engines ${game.engines.length}`}
            </span>
          </div>
          <Segmented
            options={[
              { id: 'bikes', label: 'Bikes' },
              { id: 'engines', label: 'Engines' },
            ]}
            value={tab}
            onChange={setTab}
          />
        </div>

        {tab === 'bikes' ? (
          <>
            <div className="relative flex min-h-64 flex-1 flex-col">
              {current ? (
                <>
                  <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center text-center">
                    <span className="rounded-sm bg-black/40 px-2 py-0.5 text-[11px] font-bold tabular-nums">
                      {index + 1} / {activeBikes.length}
                    </span>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span key={current.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="font-display mt-1 text-[clamp(1.6rem,4.5vw,3rem)] leading-none uppercase text-shadow-display">
                        {current.name}
                      </motion.span>
                    </AnimatePresence>
                    <span className="mt-1 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-widest text-foreground/85">
                      <Sparkles className="size-3.5 text-gold" /> {CATEGORY_MAP[current.category].name}
                      <span className="text-foreground/50">·</span>
                      <StatusPill status={current.status} left={current.devMonthsLeft} />
                    </span>
                  </div>
                  <BikeStage category={current.category} stage={current.status === 'developing' ? 'primer' : 'painted'} paint={current.paint} finish={current.finish} swapKey={current.id} />
                  <StageArrow dir="prev" disabled={index <= 0} onClick={() => setIndex((i) => i - 1)} className="absolute top-1/2 left-1 -translate-y-1/2" />
                  <StageArrow dir="next" disabled={index >= activeBikes.length - 1} onClick={() => setIndex((i) => i + 1)} className="absolute top-1/2 right-1 -translate-y-1/2" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center gap-6 text-[12px] font-semibold">
                    <span>{current.stats.hp} hp</span>
                    <span>{current.stats.weight} kg</span>
                    <span>Score {Math.round(current.stats.overall)}</span>
                    <span className="hidden sm:inline">{formatMoney(current.price)}</span>
                    <span className="hidden sm:inline">{current.unitsSold.toLocaleString()} sold</span>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                  <img src="/bikes/stages/naked-chassis.webp" alt="" className="w-72 max-w-[80%] opacity-80 drop-shadow-2xl" />
                  <p className="font-display text-2xl uppercase">No models yet</p>
                  <p className="max-w-xs text-sm text-foreground/80 text-pretty">{game.engines.length === 0 ? 'Design an engine first, then wrap it in a chassis and bodywork.' : 'Your first motorcycle defines your company. Pick a category the market wants and keep it simple.'}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {current && (
                <>
                  <GButton variant="light" onClick={() => setDetail(current.id)}>
                    <Info className="size-4" /> Details
                  </GButton>
                  {current.status !== 'developing' && (
                    <>
                      <GButton variant="dark" onClick={() => setDesignTarget({ kind: 'bike', id: current.id, mode: 'facelift' })}>
                        Facelift
                      </GButton>
                      <GButton variant="dark" onClick={() => setDesignTarget({ kind: 'bike', id: current.id, mode: 'trim' })}>
                        Add trim
                      </GButton>
                    </>
                  )}
                </>
              )}
              <GButton variant="cta" size="lg" disabled={game.engines.length === 0} onClick={() => setDesignTarget({ kind: 'bike' })} className="min-w-64">
                <Plus className="size-4" /> New bike project
              </GButton>
              {game.engines.length === 0 && (
                <GButton variant="cta" size="lg" onClick={() => setDesignTarget({ kind: 'engine' })}>
                  <Cog className="size-4" /> Create first engine
                </GButton>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="grid min-h-0 flex-1 gap-2 overflow-y-auto scrollbar-none sm:grid-cols-2 xl:grid-cols-3">
              {game.engines.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center gap-3 text-center">
                  <img src="/parts/engines/v.webp" alt="" className="h-40 object-contain drop-shadow-2xl" />
                  <p className="font-display text-2xl uppercase">No engines</p>
                  <p className="max-w-xs text-sm text-foreground/80">Everything starts with an engine. A small, simple single is cheap to develop and hard to break.</p>
                </div>
              ) : (
                game.engines.map((e, i) => (
                  <motion.div key={e.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="panel-dark flex items-center gap-3 rounded-lg p-3">
                    <div className="flex size-20 shrink-0 items-center justify-center">
                      {e.type === 'electric' ? <Zap className="size-9 text-accent" /> : <img src={`/parts/engines/${e.layout}.webp`} alt="" className="max-h-full object-contain drop-shadow-lg" />}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate font-heading text-[15px] font-bold uppercase leading-tight">{e.name}</span>
                      <span className="text-[11px] text-foreground/70">{e.type === 'electric' ? `${e.motorKw} kW · ${e.batteryKwh} kWh` : `${layoutLabel(e.layout, e.cylinders)} ${e.stats.displacement}cc`}</span>
                      <span className="text-[12px] font-semibold">
                        {e.stats.hp} hp · rel {e.stats.reliability}% · {formatMoney(e.stats.unitCost)}/unit
                      </span>
                      <StatusPill status={e.status} left={e.devMonthsLeft} />
                    </div>
                  </motion.div>
                ))
              )}
            </div>
            <div className="flex justify-center">
              <GButton variant="cta" size="lg" onClick={() => setDesignTarget({ kind: 'engine' })} className="min-w-64">
                <Cog className="size-4" /> New motor project
              </GButton>
            </div>
          </>
        )}
      </div>

      <BikeDetailModal bikeId={detail} onClose={() => setDetail(null)} />
    </Scene>
  )
}

function StatusPill({ status, left }: { status: string; left: number }) {
  if (status === 'developing') return <Pill tone="warning">{left} mo left</Pill>
  if (status === 'production') return <Pill tone="ev">On sale</Pill>
  if (status === 'ready') return <Pill tone="primary">Ready</Pill>
  return <Pill>{status}</Pill>
}
