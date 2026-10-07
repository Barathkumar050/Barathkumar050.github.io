'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game/store'
import { dealerCost, dealerReach, dealersOf, evAdoption, formatMoney, formatNumber, regionMarketUnits } from '@/lib/game/sim/tick'
import { motion } from 'motion/react'
import { Store } from 'lucide-react'
import { CATEGORIES, CATEGORY_MAP, REGIONS, interpolateCurve } from '@/lib/game/data/world'
import { categoryBenchmark } from '@/lib/game/sim/review'
import type { RegionId } from '@/lib/game/types'
import { bikeToSpec } from '@/lib/game/spec'
import { Empty, GButton, Modal, Panel, Pill, SectionTitle, Segmented, Slider, Stat, StatBar } from '../ui'
import { BikeDetailModal } from '../bike-detail'
import { BikeSprite } from '../bike-sprite'
import { sfx } from '@/lib/game/audio'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export function MarketScreen() {
  const game = useGame((s) => s.game)!
  const [tab, setTab] = useState<'lineup' | 'regions' | 'rivals' | 'trends'>('lineup')
  const [detail, setDetail] = useState<string | null>(null)
  const [campaignRegion, setCampaignRegion] = useState<RegionId | null>(null)

  const onSale = game.bikes.filter((b) => b.status === 'production')
  const ready = game.bikes.filter((b) => b.status === 'ready')
  const last = game.history[game.history.length - 1]

  return (
    <>
      <SectionTitle hint="Sales depend on how your bike scores against rivals in each category, price vs fair price, regional awareness and reputation.">Market</SectionTitle>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Units (mo)" value={formatNumber(last?.unitsSold ?? 0)} />
        <Stat label="Share" value={`${((last?.marketShare ?? 0) * 100).toFixed(1)}%`} />
        <Stat label="Reputation" value={Math.round(game.reputation)} />
      </div>

      <Segmented
        options={[
          { id: 'lineup', label: 'Lineup' },
          { id: 'regions', label: 'Regions' },
          { id: 'rivals', label: 'Rivals' },
          { id: 'trends', label: 'Trends' },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'lineup' && (
        <>
          {ready.length > 0 && (
            <div className="rounded-xl border border-warning/30 bg-warning/10 p-3 text-sm">
              {ready.length} finished model{ready.length > 1 ? 's' : ''} waiting for a production line: {ready.map((b) => b.name).join(', ')}.
            </div>
          )}
          {onSale.length === 0 ? (
            <Empty title="Nothing on sale" body="Finish a prototype and assign it to a production line to start selling." />
          ) : (
            <ul className="flex flex-col gap-3">
              {onSale.map((b) => {
                const bench = categoryBenchmark(b.category, game.competitors, game.year)
                const share = game.categoryShare[b.category] ?? 0
                return (
                  <li key={b.id}>
                    <button type="button" onClick={() => setDetail(b.id)} className="flex w-full flex-col gap-2 glass rounded-2xl p-3 text-left hover:border-muted-foreground/40">
                      <div className="flex gap-3">
                        <div className="w-28 shrink-0">
                          <BikeSprite category={b.category} paint={b.paint} accent={b.accent} finish={b.finish} spec={bikeToSpec(b, game.engines.find((e) => e.id === b.engineId))} size="sm" />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <span className="truncate font-heading text-lg font-bold uppercase leading-tight">{b.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {CATEGORY_MAP[b.category].name} · {formatMoney(b.price)}
                          </span>
                          <div className="flex flex-wrap gap-1">
                            <Pill tone="ev">{formatNumber(b.lastMonthSales)}/mo</Pill>
                            <Pill tone={b.stats.overall >= bench ? 'primary' : 'warning'}>
                              score {Math.round(b.stats.overall)} vs {Math.round(bench)}
                            </Pill>
                            {b.review && <Pill>{b.review.overall.toFixed(1)}/10</Pill>}
                          </div>
                        </div>
                      </div>
                      <StatBar label={`Share of ${CATEGORY_MAP[b.category].name.toLowerCase()} segment`} value={share * 100} suffix="%" tone="muted" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}

      {tab === 'regions' && (
        <ul className="flex flex-col gap-3">
          {REGIONS.map((r) => {
            const campaign = game.campaigns.find((c) => c.region === r.id)
            const ev = evAdoption(r.id, game.year)
            const favourites = CATEGORIES.filter((c) => (r.prefs[c.id] ?? 1) >= 1.3)
              .map((c) => c.name)
              .join(', ')
            return (
              <li key={r.id} className="flex flex-col gap-2 glass rounded-2xl p-3">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-lg font-bold uppercase">{r.name}</span>
                  <span className="text-xs text-muted-foreground">{formatNumber(regionMarketUnits(r.id, game.year))} bikes/mo market</span>
                </div>
                <StatBar label="Brand awareness" value={game.awareness[r.id]} hint="Awareness decays without marketing. Low awareness caps sales even for a great bike." />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>Sold last mo: {formatNumber(game.lastSalesByRegion[r.id] ?? 0)}</span>
                  <span>Price sensitivity: {r.priceSensitivity >= 1.3 ? 'high' : r.priceSensitivity <= 0.8 ? 'low' : 'medium'}</span>
                  {game.year >= r.evAdoptionYear - 6 && <span className="text-accent">EV interest {Math.round(ev * 100)}%</span>}
                </div>
                <p className="text-xs text-muted-foreground">Loves: {favourites || 'everything equally'}</p>
                <DealerRow region={r.id} />
                <div className="flex items-center justify-between gap-2">
                  {campaign ? (
                    <span className="text-xs text-accent">
                      Campaign {formatMoney(campaign.monthlyBudget)}/mo · {campaign.monthsLeft} mo left
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">No campaign running</span>
                  )}
                  <GButton size="sm" variant={campaign ? 'secondary' : 'primary'} onClick={() => setCampaignRegion(r.id)}>
                    {campaign ? 'Adjust' : 'Advertise'}
                  </GButton>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {tab === 'rivals' && (
        <>
            <Panel title="Market share">
              {(() => {
                const rows = [{ name: game.company.name, share: (last?.marketShare ?? 0) * 100, color: game.company.logoColor }, ...game.competitors.filter((c) => c.alive).map((c) => ({ name: c.name, share: c.marketShare * 100, color: c.color }))]
                  .sort((a, b) => b.share - a.share)
                  .slice(0, 12)
                if (rows.every((r) => r.share <= 0)) {
                  return <p className="py-6 text-center text-sm text-muted-foreground">Share figures arrive after the first month of trading.</p>
                }
                return (
                  <div style={{ height: rows.length * 26 + 8 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={rows} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }} barCategoryGap={4}>
                        <XAxis type="number" hide />
                        <YAxis type="category" dataKey="name" width={120} interval={0} tick={{ fontSize: 11, fill: 'var(--foreground)' }} axisLine={false} tickLine={false} />
                        <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={(v) => `${Number(v).toFixed(1)}%`} />
                        <Bar dataKey="share" radius={4}>
                          {rows.map((r) => (
                            <Cell key={r.name} fill={r.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )
              })()}
            </Panel>
          <ul className="flex flex-col gap-2">
            {game.competitors.map((c) => (
              <li key={c.id} className={`glass rounded-2xl p-3 ${c.alive ? '' : 'opacity-50'}`}>
                <div className="mb-1 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="size-3 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="font-heading text-base font-bold uppercase">{c.name}</span>
                    {!c.alive && <Pill tone="danger">Defunct</Pill>}
                  </div>
                  <span className="text-xs text-muted-foreground">rep {Math.round(c.reputation)}</span>
                </div>
                <ul className="flex flex-wrap gap-1">
                  {c.lineup.slice(0, 6).map((b) => (
                    <li key={b.id} className="rounded-md glass-inset px-2 py-0.5 text-[11px]">
                      {b.name} <span className="text-muted-foreground">({CATEGORY_MAP[b.category].name}, {Math.round(b.score)}, {formatMoney(b.price)})</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </>
      )}

      {tab === 'trends' && (
        <>
          <Panel title={`Segment demand, ${game.year}`}>
            <ul className="flex flex-col gap-2">
              {CATEGORIES.map((c) => {
                const now = interpolateCurve(c.demandCurve, game.year)
                const next = interpolateCurve(c.demandCurve, game.year + 5)
                const trend = next - now
                const open = game.year >= c.unlockYear && (!c.requiresTech || game.unlockedTech.includes(c.requiresTech))
                return (
                  <li key={c.id} className={open ? '' : 'opacity-50'}>
                    <StatBar label={`${c.name}${open ? '' : ' (locked)'}  ${trend > 0.01 ? '↑ growing' : trend < -0.01 ? '↓ shrinking' : '→ stable'}`} value={now * 100} max={40} suffix="%" tone={trend > 0.01 ? 'ev' : trend < -0.01 ? 'warning' : 'muted'} />
                  </li>
                )
              })}
            </ul>
          </Panel>
          <Panel title="Era notes">
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{eraNote(game.year)}</p>
          </Panel>
        </>
      )}

      <BikeDetailModal bikeId={detail} onClose={() => setDetail(null)} />
      {campaignRegion && <CampaignModal region={campaignRegion} onClose={() => setCampaignRegion(null)} />}
    </>
  )
}

function eraNote(year: number) {
  if (year < 1970) return 'Simple singles and twins dominate. Buyers want cheap, reliable transport. Scooters rule the cities and cafe racers rule the weekends.'
  if (year < 1980) return 'The superbike era. Inline-fours, disc brakes and real speed. Japanese-style volume manufacturers are squeezing margins.'
  if (year < 1990) return 'Fairings, liquid cooling and sports bikes everywhere. Cruiser demand climbs in North America. Touring becomes a serious segment.'
  if (year < 2000) return 'Fuel injection and adventure bikes arrive. Emissions regulations begin to bite. Reliability expectations are now very high.'
  if (year < 2012) return 'Electronics age: ABS, traction control, riding modes. Premium nakeds grow fast. The first electric motorcycles appear.'
  if (year < 2025) return 'Electric adoption ramps in Asia and Europe. Combustion emissions rules tighten sharply. Adventure is the biggest premium segment.'
  return 'Electric is mainstream in most regions. Solid-state batteries, radar assist and connectivity decide who wins. Combustion survives in cruisers and classics.'
}

function CampaignModal({ region, onClose }: { region: RegionId; onClose: () => void }) {
  const game = useGame((s) => s.game)!
  const startCampaign = useGame((s) => s.startCampaign)
  const stopCampaign = useGame((s) => s.stopCampaign)
  const showToast = useGame((s) => s.showToast)
  const existing = game.campaigns.find((c) => c.region === region)
  const [budget, setBudget] = useState(existing?.monthlyBudget ?? 20000)
  const [months, setMonths] = useState(existing?.monthsLeft ?? 6)
  const r = REGIONS.find((x) => x.id === region)!
  const marketerBoost = 1 + game.staff.marketers * 0.08 * game.staff.marketerSkill

  return (
    <Modal open onClose={onClose} title={`Advertise in ${r.name}`}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">Campaigns raise awareness each month. Marketers ({game.staff.marketers}) multiply the effect ×{marketerBoost.toFixed(2)}.</p>
        <Slider label="Monthly budget" value={budget} min={5000} max={300000} step={5000} onChange={setBudget} format={(v) => formatMoney(v)} />
        <Slider label="Duration" value={months} min={1} max={24} onChange={setMonths} format={(v) => `${v} months`} />
        <div className="rounded-lg glass-inset p-3 text-sm">
          Total commitment <span className="font-heading font-bold">{formatMoney(budget * months)}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {existing ? (
            <GButton
              variant="danger"
              onClick={() => {
                stopCampaign(region)
                onClose()
              }}
            >
              Stop campaign
            </GButton>
          ) : (
            <GButton variant="secondary" onClick={onClose}>
              Cancel
            </GButton>
          )}
          <GButton
            onClick={() => {
              const err = startCampaign(region, budget, months)
              if (err) {
                sfx.error()
                showToast(err)
                return
              }
              sfx.cash()
              onClose()
            }}
          >
            {existing ? 'Update' : 'Launch'}
          </GButton>
        </div>
      </div>
    </Modal>
  )
}

function DealerRow({ region }: { region: RegionId }) {
  const game = useGame((s) => s.game)!
  const openDealer = useGame((s) => s.openDealer)
  const showToast = useGame((s) => s.showToast)
  const count = dealersOf(game)[region]
  const cost = dealerCost(game, region)
  const max = 2 + game.company.level * 2
  const reach = dealerReach(count)
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg glass-inset px-3 py-2">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <Store className="size-3.5" /> Dealerships
          <span className="font-mono text-foreground tabular-nums">
            {count}/{max}
          </span>
          <span className="text-accent">reach ×{reach.toFixed(2)}</span>
        </span>
        <div className="flex gap-1" aria-hidden="true">
          {Array.from({ length: max }).map((_, i) => (
            <motion.span key={i} initial={false} animate={{ backgroundColor: i < count ? 'var(--primary)' : 'var(--steel)', scale: i < count ? 1 : 0.85 }} transition={{ type: 'spring', stiffness: 400, damping: 24 }} className="h-1.5 w-5 rounded-full" />
          ))}
        </div>
      </div>
      <GButton
        size="sm"
        variant="secondary"
        disabled={count >= max}
        onClick={() => {
          const err = openDealer(region)
          if (err) {
            sfx.error()
            showToast(err)
          } else {
            sfx.cash()
            showToast('Dealership opened')
          }
        }}
      >
        Open · {formatMoney(cost)}
      </GButton>
    </div>
  )
}
