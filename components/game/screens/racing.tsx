'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game/store'
import { formatMoney } from '@/lib/game/sim/tick'
import { RACE_SERIES } from '@/lib/game/data/achievements'
import { TECH_MAP } from '@/lib/game/data/tech'
import { Empty, GButton, Modal, Panel, Pill, SectionTitle, Stat } from '../ui'
import { sfx } from '@/lib/game/audio'
import { cn } from '@/lib/utils'

export function RacingScreen() {
  const game = useGame((s) => s.game)!
  const enterRace = useGame((s) => s.enterRace)
  const withdrawRace = useGame((s) => s.withdrawRace)
  const showToast = useGame((s) => s.showToast)
  const setScreen = useGame((s) => s.setScreen)
  const [entering, setEntering] = useState<string | null>(null)

  const hasDept = game.unlockedTech.includes('race_dept')
  const eligible = game.bikes.filter((b) => b.status === 'ready' || b.status === 'production')

  return (
    <>
      <SectionTitle hint="Racing builds reputation fast and feeds research points back to engineering. Results depend on performance, handling and reliability.">Racing</SectionTitle>

      <img src="/art/race.webp" alt="Race track" className="h-32 w-full rounded-xl object-cover" />

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Wins" value={game.lifetime.raceWins} />
        <Stat label="Active" value={game.races.length} />
        <Stat label="Rep" value={Math.round(game.reputation)} />
      </div>

      {!hasDept ? (
        <Empty
          title="No racing department"
          body={`Research "${TECH_MAP.race_dept.name}" to go racing. It also unlocks Race Engineering for more power.`}
          action={
            <GButton size="sm" onClick={() => setScreen('research')}>
              Open R&D
            </GButton>
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {RACE_SERIES.map((s) => {
            const entry = game.races.find((r) => r.seriesId === s.id)
            const bike = entry ? game.bikes.find((b) => b.id === entry.bikeId) : null
            const techOk = game.unlockedTech.includes(s.requiresTech)
            const yearOk = game.year >= s.year
            const locked = !techOk || !yearOk
            return (
              <li key={s.id} className={cn('flex flex-col gap-2 rounded-xl border p-3', entry ? 'border-primary/50 bg-primary/5' : 'border-border bg-card', locked && 'opacity-60')}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-heading text-lg font-bold uppercase leading-tight">{s.name}</span>
                    <span className="text-xs text-muted-foreground">{s.description}</span>
                  </div>
                  {s.evOnly && <Pill tone="ev">Electric</Pill>}
                </div>
                <div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                  <span>Entry {formatMoney(s.entryFee)}</span>
                  <span>Prize up to {formatMoney(s.prize)}/race</span>
                  <span>Season 12 months</span>
                </div>
                {entry && bike ? (
                  <div className="flex items-center justify-between rounded-lg bg-surface p-2">
                    <div className="flex flex-col text-sm">
                      <span className="font-semibold">{bike.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {entry.points} pts · {entry.wins} wins · best P{entry.bestFinish || '—'} · {entry.seasonsLeft} races left
                      </span>
                    </div>
                    <GButton size="sm" variant="ghost" onClick={() => withdrawRace(s.id)}>
                      Withdraw
                    </GButton>
                  </div>
                ) : locked ? (
                  <span className="text-xs text-warning">{!yearOk ? `Starts ${s.year}` : `Research: ${TECH_MAP[s.requiresTech].name}`}</span>
                ) : (
                  <GButton size="sm" disabled={eligible.length === 0} onClick={() => setEntering(s.id)}>
                    {eligible.length === 0 ? 'No finished bikes' : 'Enter a bike'}
                  </GButton>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {entering && (
        <Modal open onClose={() => setEntering(null)} title="Choose your entry">
          <ul className="flex flex-col gap-2">
            {eligible.map((b) => {
              const engine = game.engines.find((e) => e.id === b.engineId)
              const series = RACE_SERIES.find((r) => r.id === entering)!
              const evMismatch = series.evOnly ? engine?.type !== 'electric' : engine?.type === 'electric'
              return (
                <li key={b.id}>
                  <button
                    type="button"
                    disabled={evMismatch}
                    onClick={() => {
                      const err = enterRace(entering, b.id)
                      if (err) {
                        sfx.error()
                        showToast(err)
                        return
                      }
                      sfx.confirm()
                      setEntering(null)
                    }}
                    className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface p-3 text-left hover:border-primary disabled:opacity-40"
                  >
                    <span className="size-8 shrink-0 rounded-full border-2 border-border" style={{ backgroundColor: b.paint }} />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-semibold">{b.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {b.stats.hp} hp · {Math.round(b.stats.topSpeed)} km/h · handling {Math.round(b.stats.handling)} · rel {Math.round(b.stats.reliability)}
                      </span>
                    </div>
                    {evMismatch && <Pill tone="warning">Wrong class</Pill>}
                  </button>
                </li>
              )
            })}
          </ul>
        </Modal>
      )}

      <Panel title="How results work">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Each month your bike races against a field scaled to the series. Finishing position comes from performance and handling, with a reliability roll — a DNF scores nothing. Wins add reputation, prize money and research points. The Performance and Adventure philosophies get a small bonus.
        </p>
      </Panel>
    </>
  )
}
