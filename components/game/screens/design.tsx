'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game/store'
import { formatMoney } from '@/lib/game/sim/tick'
import { layoutLabel } from '@/lib/game/sim/engine'
import { COMPANY_LEVELS, CATEGORY_MAP } from '@/lib/game/data/world'
import { bikeToSpec } from '@/lib/game/spec'
import { Empty, GButton, Panel, Pill, SectionTitle, Segmented } from '../ui'
import { BikeSprite } from '../bike-sprite'
import { EngineDesigner } from '../design/engine-designer'
import { BikeDesigner } from '../design/bike-designer'
import { BikeDetailModal } from '../bike-detail'
import { Zap } from 'lucide-react'

export function DesignScreen() {
  const game = useGame((s) => s.game)!
  const designTarget = useGame((s) => s.designTarget)
  const setDesignTarget = useGame((s) => s.setDesignTarget)
  const [tab, setTab] = useState<'bikes' | 'engines'>(designTarget?.kind === 'engine' ? 'engines' : 'bikes')
  const [detail, setDetail] = useState<string | null>(null)

  if (designTarget?.kind === 'engine') return <EngineDesigner onClose={() => setDesignTarget(null)} />
  if (designTarget?.kind === 'bike') return <BikeDesigner baseId={designTarget.id} mode={designTarget.mode} onClose={() => setDesignTarget(null)} />

  const level = COMPANY_LEVELS[game.company.level - 1]
  const activeBikes = game.bikes.filter((b) => b.status !== 'retired')
  const retired = game.bikes.filter((b) => b.status === 'retired')
  const readyEngines = game.engines.filter((e) => e.status === 'ready')

  return (
    <>
      <div className="flex items-center justify-between">
        <SectionTitle hint="Engines power bikes. Design an engine first, then wrap it in a chassis.">Design Studio</SectionTitle>
      </div>

      <Segmented
        options={[
          { id: 'bikes', label: `Bikes ${activeBikes.length}/${level.slots}` },
          { id: 'engines', label: `Engines ${game.engines.length}` },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'bikes' && (
        <>
          <GButton block size="lg" disabled={readyEngines.length === 0 && game.engines.length === 0} onClick={() => setDesignTarget({ kind: 'bike' })}>
            New motorcycle
          </GButton>
          {game.engines.length === 0 && <p className="-mt-2 text-center text-xs text-warning">You need an engine before you can design a bike.</p>}

          {activeBikes.length === 0 ? (
            <Empty title="No models yet" body="Your first motorcycle defines your company. Pick a category the market wants and keep the first one simple." />
          ) : (
            <ul className="flex flex-col gap-3">
              {activeBikes.map((b) => (
                <li key={b.id}>
                  <button type="button" onClick={() => setDetail(b.id)} className="flex w-full flex-col gap-2 glass rounded-2xl p-3 text-left transition-colors hover:border-muted-foreground/40">
                    <BikeSprite category={b.category} paint={b.paint} accent={b.accent} finish={b.finish} spec={bikeToSpec(b, game.engines.find((e) => e.id === b.engineId))} size="sm" />
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-heading text-lg font-bold uppercase leading-tight">{b.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {CATEGORY_MAP[b.category].name} · {b.stats.hp} hp · {b.stats.weight} kg · score {Math.round(b.stats.overall)}
                        </span>
                      </div>
                      <StatusPill status={b.status} left={b.devMonthsLeft} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {retired.length > 0 && (
            <Panel title="Retired">
              <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                {retired.map((b) => (
                  <li key={b.id} className="flex justify-between">
                    <span>{b.name}</span>
                    <span className="tabular-nums">{b.unitsSold.toLocaleString()} sold</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </>
      )}

      {tab === 'engines' && (
        <>
          <GButton block size="lg" onClick={() => setDesignTarget({ kind: 'engine' })}>
            New engine
          </GButton>
          {game.engines.length === 0 ? (
            <Empty title="No engines" body="Everything starts with an engine. A small, simple single is cheap to develop and hard to break." />
          ) : (
            <ul className="flex flex-col gap-2">
              {game.engines.map((e) => (
                <li key={e.id} className="flex items-center gap-3 glass rounded-2xl p-3">
                  <div className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${e.type === 'electric' ? 'bg-accent/15 text-accent' : 'bg-primary/15 text-primary'}`}>
                    {e.type === 'electric' ? <Zap className="size-5" /> : <span className="font-heading text-sm font-bold">{e.stats.displacement}</span>}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-heading text-base font-bold uppercase leading-tight">{e.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {e.type === 'electric' ? `${e.motorKw} kW · ${e.batteryKwh} kWh` : `${layoutLabel(e.layout, e.cylinders)} ${e.stats.displacement}cc`} · {e.stats.hp} hp · rel {e.stats.reliability} · {formatMoney(e.stats.unitCost)}/unit
                    </span>
                  </div>
                  <StatusPill status={e.status} left={e.devMonthsLeft} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <BikeDetailModal bikeId={detail} onClose={() => setDetail(null)} />
    </>
  )
}

function StatusPill({ status, left }: { status: string; left: number }) {
  if (status === 'developing') return <Pill tone="warning">{left} mo</Pill>
  if (status === 'production') return <Pill tone="ev">On sale</Pill>
  if (status === 'ready') return <Pill tone="primary">Ready</Pill>
  return <Pill>{status}</Pill>
}
