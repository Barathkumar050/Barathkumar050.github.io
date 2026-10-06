'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game/store'
import { fairPrice } from '@/lib/game/sim/bike'
import { formatMoney, formatNumber } from '@/lib/game/sim/tick'
import { CATEGORY_MAP } from '@/lib/game/data/world'
import { bikeToSpec } from '@/lib/game/spec'
import { GButton, Modal, Pill, Slider, Stat, StatBar } from './ui'
import { BikeSprite } from './bike-sprite'
import { sfx } from '@/lib/game/audio'

export function BikeDetailModal({ bikeId, onClose }: { bikeId: string | null; onClose: () => void }) {
  const game = useGame((s) => s.game)!
  const setBikePrice = useGame((s) => s.setBikePrice)
  const startProduction = useGame((s) => s.startProduction)
  const stopProduction = useGame((s) => s.stopProduction)
  const retireBike = useGame((s) => s.retireBike)
  const setDesignTarget = useGame((s) => s.setDesignTarget)
  const setScreen = useGame((s) => s.setScreen)
  const showToast = useGame((s) => s.showToast)
  const [confirmRetire, setConfirmRetire] = useState(false)

  const bike = game.bikes.find((b) => b.id === bikeId)
  if (!bike) return null
  const engine = game.engines.find((e) => e.id === bike.engineId)
  const fair = fairPrice(bike.category, bike.stats.overall, game.year)
  const margin = bike.price - bike.stats.unitCost
  const priceRatio = bike.price / fair

  return (
    <Modal open onClose={onClose} title={bike.name}>
      <div className="flex flex-col gap-4">
        <BikeSprite category={bike.category} paint={bike.paint} accent={bike.accent} finish={bike.finish} spec={bikeToSpec(bike, engine)} size="md" />
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone="primary">{CATEGORY_MAP[bike.category].name}</Pill>
          <Pill>{engine?.name}</Pill>
          <Pill tone={bike.status === 'production' ? 'ev' : bike.status === 'developing' ? 'warning' : 'muted'}>{bike.status === 'developing' ? `${bike.devMonthsLeft} mo to prototype` : bike.status}</Pill>
          {bike.generation > 1 && <Pill>Gen {bike.generation}</Pill>}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Stat label="Score" value={Math.round(bike.stats.overall)} />
          <Stat label="Sold" value={formatNumber(bike.unitsSold)} sub={`${formatNumber(bike.lastMonthSales)} last mo`} />
          <Stat label="Stock" value={formatNumber(bike.inventory)} />
        </div>

        {bike.review && (
          <div className="rounded-xl glass-inset p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-heading text-base font-bold uppercase tracking-wide">Press review</span>
              <span className="font-heading text-2xl font-bold text-primary">{bike.review.overall.toFixed(1)}/10</span>
            </div>
            <p className="mb-3 text-sm leading-relaxed italic text-foreground/90">&ldquo;{bike.review.quote}&rdquo;</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              <StatBar label="Performance" value={bike.review.performance * 10} tone="muted" />
              <StatBar label="Handling" value={bike.review.handling * 10} tone="muted" />
              <StatBar label="Comfort" value={bike.review.comfort * 10} tone="muted" />
              <StatBar label="Reliability" value={bike.review.reliability * 10} tone="muted" />
              <StatBar label="Technology" value={bike.review.technology * 10} tone="muted" />
              <StatBar label="Value" value={bike.review.value * 10} tone="muted" />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          <StatBar label="Handling" value={bike.stats.handling} />
          <StatBar label="Comfort" value={bike.stats.comfort} />
          <StatBar label="Reliability" value={bike.stats.reliability} />
          <StatBar label="Style" value={bike.stats.style} tone="ev" />
        </div>
        <p className="text-xs text-muted-foreground">
          {bike.stats.hp} hp · {bike.stats.weight} kg · {Math.round(bike.stats.topSpeed)} km/h · 0-100 in {bike.stats.accel.toFixed(1)}s · {engine?.type === 'electric' ? `${bike.stats.range} km range` : `${bike.stats.economy} km/l`}
        </p>

        {bike.status !== 'developing' && bike.status !== 'retired' && (
          <div className="flex flex-col gap-2 rounded-xl glass-inset p-3">
            <Slider label="Retail price" value={bike.price} min={Math.round(bike.stats.unitCost * 0.8)} max={Math.round(fair * 2.2)} step={10} onChange={(v) => setBikePrice(bike.id, v)} format={(v) => formatMoney(v)} />
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">
                Unit cost {formatMoney(bike.stats.unitCost)} · fair {formatMoney(fair)}
              </span>
              <span className={margin > 0 ? 'text-accent' : 'text-destructive'}>
                {margin >= 0 ? '+' : ''}
                {formatMoney(margin)} / unit
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {priceRatio > 1.3 ? 'Expensive — expect low volume unless your reputation is strong.' : priceRatio < 0.85 ? 'Bargain — volume up, margins thin.' : 'Priced around what the market expects.'}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          {bike.status === 'ready' && (
            <GButton
              onClick={() => {
                const err = startProduction(bike.id)
                if (err) {
                  sfx.error()
                  showToast(err)
                } else sfx.cash()
              }}
            >
              Start production
            </GButton>
          )}
          {bike.status === 'production' && (
            <GButton variant="secondary" onClick={() => stopProduction(bike.id)}>
              Pause production
            </GButton>
          )}
          {bike.status !== 'developing' && bike.status !== 'retired' && (
            <>
              <GButton
                variant="secondary"
                onClick={() => {
                  onClose()
                  setDesignTarget({ kind: 'bike', id: bike.id, mode: 'facelift' })
                  setScreen('design')
                }}
              >
                Facelift (Gen {bike.generation + 1})
              </GButton>
              <GButton
                variant="secondary"
                onClick={() => {
                  onClose()
                  setDesignTarget({ kind: 'bike', id: bike.id, mode: 'trim' })
                  setScreen('design')
                }}
              >
                Clone as trim
              </GButton>
            </>
          )}
          {bike.status !== 'retired' && !confirmRetire && (
            <GButton variant="danger" onClick={() => setConfirmRetire(true)}>
              Retire model
            </GButton>
          )}
          {confirmRetire && (
            <GButton
              variant="danger"
              onClick={() => {
                retireBike(bike.id)
                onClose()
              }}
            >
              Confirm retire
            </GButton>
          )}
        </div>
      </div>
    </Modal>
  )
}
