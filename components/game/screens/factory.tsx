'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game/store'
import { defectRate, formatMoney, formatNumber, lineCapacity, workersNeeded, SALARIES } from '@/lib/game/sim/tick'
import { COMPANY_LEVELS } from '@/lib/game/data/world'
import { GButton, Panel, Pill, SectionTitle, Slider, Stat, StatBar } from '../ui'
import { BikeDetailModal } from '../bike-detail'
import { sfx } from '@/lib/game/audio'
import { cn } from '@/lib/utils'

export function FactoryScreen() {
  const game = useGame((s) => s.game)!
  const assignLine = useGame((s) => s.assignLine)
  const addLine = useGame((s) => s.addLine)
  const upgradeAutomation = useGame((s) => s.upgradeAutomation)
  const upgradeQC = useGame((s) => s.upgradeQC)
  const setWorkers = useGame((s) => s.setWorkers)
  const showToast = useGame((s) => s.showToast)
  const [detail, setDetail] = useState<string | null>(null)
  const [assigning, setAssigning] = useState<string | null>(null)

  const level = COMPANY_LEVELS[game.company.level - 1]
  const capacity = game.factory.lines.reduce((a, l) => a + lineCapacity(game, l.automation), 0)
  const needed = workersNeeded(game)
  const staffing = needed === 0 ? 1 : Math.min(1, game.factory.workers / needed)
  const sellable = game.bikes.filter((b) => b.status === 'ready' || b.status === 'production')
  const nextLineCost = 150000 * (1 + game.factory.lines.length * 0.5)
  const defects = defectRate(game)

  const run = (fn: () => string | null) => {
    const err = fn()
    if (err) {
      sfx.error()
      showToast(err)
    } else sfx.cash()
  }

  return (
    <>
      <SectionTitle hint="Each line builds one model. Capacity depends on automation and staffing. Unsold units pile up as inventory.">Factory</SectionTitle>

      <img src="/art/factory.webp" alt="Factory floor" className="h-32 w-full rounded-xl object-cover" />

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Capacity" value={formatNumber(capacity * staffing)} sub="units / month" />
        <Stat label="Lines" value={`${game.factory.lines.length}/${level.lines}`} />
        <Stat label="Defect rate" value={`${(defects * 100).toFixed(1)}%`} tone={defects < 0.03 ? 'good' : defects > 0.05 ? 'bad' : undefined} />
      </div>

      <Panel title="Production lines" action={<GButton size="sm" variant="secondary" disabled={game.factory.lines.length >= level.lines} onClick={() => run(addLine)}>{game.factory.lines.length >= level.lines ? 'Max for level' : `+ Line ${formatMoney(nextLineCost)}`}</GButton>}>
        <ul className="flex flex-col gap-3">
          {game.factory.lines.map((line, i) => {
            const bike = game.bikes.find((b) => b.id === line.bikeId)
            const cap = Math.round(lineCapacity(game, line.automation) * staffing)
            const nextAuto = line.automation + 1
            return (
              <li key={line.id} className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-base font-bold uppercase">Line {i + 1}</span>
                  <div className="flex items-center gap-1">
                    {[0, 1, 2].map((n) => (
                      <span key={n} className={cn('h-1.5 w-5 rounded-full', n < line.automation ? 'bg-accent' : 'bg-steel')} />
                    ))}
                    <span className="ml-1 text-[11px] text-muted-foreground">auto</span>
                  </div>
                </div>
                {bike ? (
                  <button type="button" onClick={() => setDetail(bike.id)} className="flex items-center gap-3 rounded-lg bg-card p-2 text-left">
                    <span className="size-8 shrink-0 rounded-full border-2 border-border" style={{ backgroundColor: bike.paint }} />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-semibold">{bike.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {cap}/mo · stock {formatNumber(bike.inventory)} · sold {formatNumber(bike.lastMonthSales)} last mo
                      </span>
                    </div>
                    <Pill tone={bike.inventory > cap * 3 ? 'warning' : 'ev'}>{bike.inventory > cap * 3 ? 'Overstock' : 'Building'}</Pill>
                  </button>
                ) : (
                  <p className="rounded-lg border border-dashed border-border p-2 text-center text-xs text-muted-foreground">Idle — assign a model</p>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <GButton size="sm" variant="secondary" onClick={() => setAssigning(line.id)}>
                    {bike ? 'Change model' : 'Assign model'}
                  </GButton>
                  <GButton size="sm" variant="secondary" disabled={nextAuto > 3} onClick={() => run(() => upgradeAutomation(line.id))}>
                    {nextAuto > 3 ? 'Fully automated' : `Automate ${formatMoney(200000 * nextAuto)}`}
                  </GButton>
                </div>
              </li>
            )
          })}
        </ul>
      </Panel>

      <Panel title="Workforce">
        <div className="flex flex-col gap-3">
          <Slider label="Assembly workers" value={game.factory.workers} min={0} max={Math.max(100, needed * 2)} step={5} onChange={setWorkers} format={(v) => `${v} (${formatMoney(v * SALARIES.worker)}/mo)`} />
          <StatBar label={`Staffing vs ${needed} needed`} value={staffing * 100} tone={staffing < 1 ? 'warning' : 'ev'} suffix="%" hint="Understaffed lines run slower. Overstaffing just costs salaries. Automation reduces the workers each line needs." />
          {staffing < 1 && <p className="text-xs text-warning">Lines are running at {Math.round(staffing * 100)}% output.</p>}
          {game.factory.workers > needed * 1.2 && <p className="text-xs text-muted-foreground">You are paying {game.factory.workers - needed} more workers than the lines need.</p>}
        </div>
      </Panel>

      <Panel title="Quality control" action={<Pill tone={game.factory.qualityControl > 0 ? 'ev' : 'muted'}>Level {game.factory.qualityControl}/3</Pill>}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">Inspection reduces defects, warranty costs and recall risk. Current defect rate {(defects * 100).toFixed(1)}%.</p>
          <GButton size="sm" variant="secondary" disabled={game.factory.qualityControl >= 3} onClick={() => run(upgradeQC)}>
            {game.factory.qualityControl >= 3 ? 'Maxed' : `Upgrade ${formatMoney(100000 * (game.factory.qualityControl + 1))}`}
          </GButton>
        </div>
      </Panel>

      <Panel title="Inventory">
        {sellable.length === 0 ? (
          <p className="text-sm text-muted-foreground">No finished models yet.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {sellable.map((b) => (
              <li key={b.id} className="flex items-center justify-between text-sm">
                <button type="button" onClick={() => setDetail(b.id)} className="truncate font-semibold hover:text-primary">
                  {b.name}
                </button>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {formatNumber(b.inventory)} in stock · {formatMoney(b.inventory * b.stats.unitCost)} tied up
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {assigning && (
        <AssignModal
          lineId={assigning}
          onClose={() => setAssigning(null)}
          onPick={(bikeId) => {
            assignLine(assigning, bikeId)
            if (bikeId) sfx.confirm()
            setAssigning(null)
          }}
        />
      )}
      <BikeDetailModal bikeId={detail} onClose={() => setDetail(null)} />
    </>
  )
}

function AssignModal({ lineId, onClose, onPick }: { lineId: string; onClose: () => void; onPick: (bikeId: string | null) => void }) {
  const game = useGame((s) => s.game)!
  const line = game.factory.lines.find((l) => l.id === lineId)
  const candidates = game.bikes.filter((b) => b.status === 'ready' || b.status === 'production')
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-popover p-5 shadow-2xl">
        <h2 className="mb-3 font-heading text-2xl font-bold uppercase tracking-wide">Assign model</h2>
        {candidates.length === 0 ? (
          <p className="text-sm text-muted-foreground">No finished models. Wait for a prototype to complete.</p>
        ) : (
          <ul className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto">
            {candidates.map((b) => {
              const onLines = game.factory.lines.filter((l) => l.bikeId === b.id).length
              return (
                <li key={b.id}>
                  <button type="button" onClick={() => onPick(b.id)} className={cn('flex w-full items-center gap-3 rounded-xl border p-3 text-left', line?.bikeId === b.id ? 'border-primary bg-primary/10' : 'border-border bg-surface')}>
                    <span className="size-8 shrink-0 rounded-full border-2 border-border" style={{ backgroundColor: b.paint }} />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-semibold">{b.name}</span>
                      <span className="text-xs text-muted-foreground">
                        score {Math.round(b.stats.overall)} · {formatMoney(b.price)} · {onLines > 0 ? `on ${onLines} line${onLines > 1 ? 's' : ''}` : 'not in production'}
                      </span>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <GButton variant="secondary" onClick={onClose}>
            Cancel
          </GButton>
          <GButton variant="danger" disabled={!line?.bikeId} onClick={() => onPick(null)}>
            Clear line
          </GButton>
        </div>
      </div>
    </div>
  )
}
