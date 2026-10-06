'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, motion } from 'motion/react'
import { AnimatedNumber } from '../motion'
import { useGame } from '@/lib/game/store'
import { calcBikeStats, defaultBikeName, fairPrice } from '@/lib/game/sim/bike'
import { formatMoney, uid } from '@/lib/game/sim/tick'
import { ABS_OPTIONS, ELECTRONICS, FAIRINGS, FORKS, FRAMES, FRAME_MATERIALS, FRONT_BRAKES, GEARBOXES, PAINT_COLORS, QUALITY_TIERS, SHOCKS, TIRES, WHEELS, optionAvailable, type PartOption } from '@/lib/game/data/parts'
import { CATEGORIES, CATEGORY_MAP, CUSTOMER_GROUPS, REGIONS, interpolateCurve } from '@/lib/game/data/world'
import { TECH_MAP } from '@/lib/game/data/tech'
import type { AbsType, BikeCategory, BikeDesign, BikeStats, Fairing, Finish, ForkType, FrameMaterial, FrameType, FrontBrake, Gearbox, ShockType, TireType, WheelType } from '@/lib/game/types'
import { GButton, OptionGrid, Panel, Pill, Segmented, Stat, StatBar } from '../ui'
import { BikeSprite } from '../bike-sprite'
import { sfx } from '@/lib/game/audio'
import { ArrowLeft, Bike, Box, Cpu, Disc3, Frame, Image as ImageIcon, Palette } from 'lucide-react'
import { cn } from '@/lib/utils'

const Bike3D = dynamic(() => import('./bike-3d').then((m) => m.Bike3D), {
  ssr: false,
  loading: () => <div className="flex h-64 items-center justify-center rounded-xl bg-[#141a22] text-xs uppercase tracking-widest text-muted-foreground">Loading 3D studio…</div>,
})

type Draft = Omit<BikeDesign, 'stats' | 'id' | 'status' | 'devMonthsLeft' | 'launchedYear' | 'price' | 'unitsSold' | 'revenue' | 'inventory' | 'review' | 'lastMonthSales' | 'recallCount'>

const TABS = ['Category', 'Chassis', 'Running gear', 'Body & tech', 'Paint'] as const

const TAB_ICONS: Record<(typeof TABS)[number], typeof Box> = { Category: Bike, Chassis: Frame, 'Running gear': Disc3, 'Body & tech': Cpu, Paint: Palette }

export function BikeDesigner({ baseId, mode, onClose }: { baseId?: string; mode?: 'facelift' | 'trim'; onClose: () => void }) {
  const game = useGame((s) => s.game)!
  const addBike = useGame((s) => s.addBike)
  const showToast = useGame((s) => s.showToast)
  const engines = game.engines
  const base = baseId ? game.bikes.find((b) => b.id === baseId) : undefined
  const isTrim = mode === 'trim' && !!base

  const [tab, setTab] = useState<(typeof TABS)[number]>(isTrim ? 'Body & tech' : 'Category')
  const [view, setView] = useState<'3d' | '2d'>('3d')
  const [draft, setDraft] = useState<Draft>(() =>
    base
      ? isTrim
        ? { ...structuredClone(base), name: `${base.name.replace(/ (S|R|GT|X)$/, '')} ${['S', 'R', 'GT', 'X'][game.bikes.filter((b) => b.name.startsWith(base.name.split(' ')[0])).length % 4]}` }
        : { ...structuredClone(base), name: base.name.replace(/ Gen \d+$/, '') + ` Gen ${base.generation + 1}`, generation: base.generation + 1 }
      : {
          name: '',
          category: CATEGORIES.find((c) => game.year >= c.unlockYear && (!c.requiresTech || game.unlockedTech.includes(c.requiresTech)))?.id ?? 'scooter',
          engineId: engines[0]?.id ?? '',
          frame: 'cradle',
          frameMaterial: 'steel',
          fork: 'telescopic',
          shock: 'dual',
          frontBrake: 'drum',
          rearDisc: false,
          abs: 'none',
          wheels: 'spoke',
          tires: 'commuter',
          fairing: 'none',
          gearbox: '4',
          electronics: [],
          quality: 2,
          paint: PAINT_COLORS[0].hex,
          accent: PAINT_COLORS[8].hex,
          finish: 'gloss',
          generation: 1,
        },
  )

  const engine = engines.find((e) => e.id === draft.engineId) ?? engines[0]
  const ctx = useMemo(
    () => ({ unlockedTech: game.unlockedTech, philosophy: game.company.philosophy, engineers: game.staff.engineers, engineerSkill: game.staff.engineerSkill, designers: game.staff.designers, designerSkill: game.staff.designerSkill }),
    [game.unlockedTech, game.company.philosophy, game.staff],
  )
  const stats = useMemo(() => {
    if (!engine) return null
    const s = calcBikeStats({ ...draft, id: 'draft', status: 'developing', devMonthsLeft: 0, launchedYear: game.year, price: 0, unitsSold: 0, revenue: 0, inventory: 0, review: null, lastMonthSales: 0, recallCount: 0 }, engine, ctx)
    // Trims share the base platform, so tooling and validation are much cheaper.
    if (isTrim) return { ...s, devMonths: Math.max(1, Math.ceil(s.devMonths * 0.45)), devCost: Math.round(s.devCost * 0.4) }
    return s
  }, [draft, engine, ctx, game.year, isTrim])
  const suggested = stats ? fairPrice(draft.category, stats.overall, game.year) : 0
  // eslint-disable-next-line react-hooks/exhaustive-deps -- defaultBikeName is random; only regenerate when category or engine changes
  const fallbackName = useMemo(() => (engine ? defaultBikeName(draft.category, engine.stats.displacement, draft.generation) : 'New model'), [draft.category, engine?.id, draft.generation])
  const name = draft.name || fallbackName

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))
  const opts = <T extends string>(list: PartOption<T>[]) =>
    list.map((o) => {
      const ok = optionAvailable(o, game.unlockedTech, game.year)
      const tech = o.tech ? TECH_MAP[o.tech] : null
      return { id: o.id, name: o.name, description: o.description, locked: !ok, lockedReason: !ok ? (tech ? `Research: ${tech.name}` : `From ${o.year}`) : undefined, meta: o.cost ? `+${formatMoney(o.cost)}` : undefined }
    })

  const categoryOk = (c: (typeof CATEGORIES)[number]) => game.year >= c.unlockYear && (!c.requiresTech || game.unlockedTech.includes(c.requiresTech))
  const isEv = engine?.type === 'electric'
  const marketShare = (c: BikeCategory) => interpolateCurve(CATEGORY_MAP[c].demandCurve, game.year)

  const commit = () => {
    if (!engine || !stats) return
    if (!categoryOk(CATEGORY_MAP[draft.category])) {
      sfx.error()
      showToast(`${CATEGORY_MAP[draft.category].name} is not available yet.`)
      return
    }
    const finalName = name.trim()
    const bike: BikeDesign = {
      ...draft,
      name: finalName,
      id: uid(),
      status: 'developing',
      devMonthsLeft: stats.devMonths,
      launchedYear: game.year,
      price: suggested,
      unitsSold: 0,
      revenue: 0,
      inventory: 0,
      review: null,
      lastMonthSales: 0,
      recallCount: 0,
      stats,
    }
    const err = addBike(bike)
    if (err) {
      sfx.error()
      showToast(err)
      return
    }
    sfx.confirm()
    showToast(`${finalName} in development — ${stats.devMonths} months`)
    onClose()
  }

  if (!engine || !stats) {
    return (
      <>
        <GButton variant="ghost" onClick={onClose}>
          <ArrowLeft className="size-4" /> Back
        </GButton>
        <p className="text-sm text-muted-foreground">Design an engine first.</p>
      </>
    )
  }

  const appealEntries = Object.entries(stats.appeal).sort((a, b) => b[1] - a[1]).slice(0, 3)

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-6">
      <header className="flex items-center gap-3 lg:col-span-2">
        <button type="button" aria-label="Back" onClick={onClose} className="rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="size-5" />
        </button>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-[11px] uppercase tracking-widest text-muted-foreground">{base ? (isTrim ? `Trim of ${base.name}` : `Facelift of ${base.name}`) : 'Design studio · New model'}</span>
          <input value={draft.name} onChange={(e) => set('name', e.target.value.slice(0, 28))} placeholder={name} aria-label="Model name" className="w-full bg-transparent font-heading text-2xl font-bold uppercase outline-none placeholder:text-foreground/60 focus:text-primary" />
        </div>
        <div className="hidden flex-col items-end lg:flex">
          <span className="text-[11px] uppercase tracking-widest text-muted-foreground">Overall</span>
          <span className="font-heading text-3xl font-bold leading-none tabular-nums text-primary">{Math.round(stats.overall)}</span>
        </div>
      </header>

      <div className="flex flex-col gap-3 lg:sticky lg:top-0">
      <div className="sticky -top-4 z-20 -mx-4 bg-background/90 px-4 pb-2 backdrop-blur-sm lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:backdrop-blur-none">
      <div className="relative">
        {view === '3d' ? (
          <Bike3D
            className="h-56 w-full overflow-hidden rounded-xl sm:h-72 lg:h-[26rem]"
            spec={{
              category: draft.category,
              paint: draft.paint,
              accent: draft.accent,
              finish: draft.finish,
              fairing: draft.fairing,
              wheels: draft.wheels,
              tires: draft.tires,
              frame: draft.frame,
              frameMaterial: draft.frameMaterial,
              fork: draft.fork,
              shock: draft.shock,
              frontBrake: draft.frontBrake,
              rearDisc: draft.rearDisc,
              electronics: draft.electronics,
              quality: draft.quality,
              engine: { layout: engine.layout, cylinders: engine.cylinders, cooling: engine.cooling, electric: isEv, motorType: engine.motorType },
            }}
          />
        ) : (
          <BikeSprite category={draft.category} paint={draft.paint} accent={draft.accent} finish={draft.finish} size="lg" />
        )}
        <div className="absolute top-2 right-2 flex gap-1 rounded-lg bg-background/70 p-1 backdrop-blur">
          <button type="button" aria-label="3D view" aria-pressed={view === '3d'} onClick={() => setView('3d')} className={cn('rounded-md p-1.5', view === '3d' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}>
            <Box className="size-4" />
          </button>
          <button type="button" aria-label="Studio render" aria-pressed={view === '2d'} onClick={() => setView('2d')} className={cn('rounded-md p-1.5', view === '2d' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}>
            <ImageIcon className="size-4" />
          </button>
        </div>
        <div className="absolute bottom-2 left-2 flex items-center gap-2">
          <Pill tone="primary">{CATEGORY_MAP[draft.category].name}</Pill>
          <Pill tone={isEv ? 'ev' : 'muted'}>{engine.name}</Pill>
        </div>
        <div className="pointer-events-none absolute top-2 left-2 flex flex-col gap-1">
          <DeltaBadges stats={stats} />
        </div>
      </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <Stat label="Score" value={<AnimatedNumber value={stats.overall} />} tone={stats.overall >= 60 ? 'good' : undefined} />
        <Stat label="Top" value={<AnimatedNumber value={stats.topSpeed} />} sub="km/h" />
        <Stat label="0-100" value={<AnimatedNumber value={stats.accel} format={(v) => v.toFixed(1)} />} sub="sec" />
        <Stat label="Weight" value={<AnimatedNumber value={stats.weight} />} sub="kg" />
      </div>

      <Panel>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          <StatBar label="Handling" value={stats.handling} />
          <StatBar label="Comfort" value={stats.comfort} />
          <StatBar label="Braking" value={stats.braking} />
          <StatBar label="Reliability" value={stats.reliability} tone={stats.reliability < 50 ? 'danger' : 'primary'} />
          <StatBar label="Style" value={stats.style} tone="ev" />
          <StatBar label="Tech" value={stats.tech} tone="ev" />
          <StatBar label="Safety" value={stats.safety} tone="muted" />
          <StatBar label={isEv ? 'Range' : 'Economy'} value={isEv ? Math.min(100, stats.range / 4) : Math.min(100, stats.economy * 1.6)} suffix={isEv ? ` (${stats.range} km)` : ` (${stats.economy} km/l)`} tone="muted" />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">Appeals to:</span>
          {appealEntries.map(([g, v]) => (
            <Pill key={g} tone={v > 60 ? 'ev' : 'muted'}>
              {CUSTOMER_GROUPS[g as keyof typeof CUSTOMER_GROUPS].name} {Math.round(v)}
            </Pill>
          ))}
        </div>
      </Panel>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Unit cost" value={<AnimatedNumber value={stats.unitCost} format={formatMoney} />} />
        <Stat label="Fair price" value={<AnimatedNumber value={suggested} format={formatMoney} />} sub={`${Math.round(((suggested - stats.unitCost) / Math.max(1, suggested)) * 100)}% margin`} tone={suggested > stats.unitCost * 1.25 ? 'good' : 'bad'} />
        <Stat label="Dev" value={<AnimatedNumber value={stats.devCost} format={formatMoney} />} sub={`${stats.devMonths} months${isTrim ? ' · trim' : ''}`} />
      </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
      <div role="tablist" aria-label="Design sections" className="grid grid-cols-5 gap-1 rounded-xl bg-surface p-1">
        {TABS.map((t) => {
          const Icon = TAB_ICONS[t]
          const active = tab === t
          return (
            <button key={t} role="tab" type="button" aria-selected={active} onClick={() => { sfx.tap(); setTab(t) }} className={cn('relative flex flex-col items-center gap-1 rounded-lg px-1 py-2 transition-colors', active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
              {active && <motion.span layoutId="designer-tab" className="absolute inset-0 rounded-lg bg-primary" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <Icon className="relative size-4" />
              <span className="relative font-heading text-[11px] font-semibold uppercase leading-none tracking-wide">{t}</span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
      <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="flex flex-col gap-4">
      {tab === 'Category' && (
        <>
          <Panel title="Engine">
            <OptionGrid
              options={engines.map((e) => ({ id: e.id, name: e.name, description: `${e.stats.hp} hp · ${e.stats.weight} kg · rel ${e.stats.reliability}`, meta: e.status === 'developing' ? `Ready in ${e.devMonthsLeft} mo` : formatMoney(e.stats.unitCost) }))}
              value={draft.engineId}
              onChange={(v) => {
                const en = engines.find((e) => e.id === v)!
                setDraft((d) => ({ ...d, engineId: v, gearbox: en.type === 'electric' ? 'single' : d.gearbox === 'single' ? '5' : d.gearbox, category: en.type === 'electric' && d.category !== 'electric' && d.category !== 'scooter' ? 'electric' : d.category }))
              }}
            />
          </Panel>
          <Panel title="Category">
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((c) => {
                const ok = categoryOk(c)
                const selected = draft.category === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={!ok}
                    onClick={() => {
                      sfx.tap()
                      set('category', c.id)
                    }}
                    className={cn('flex flex-col gap-1 overflow-hidden rounded-lg border text-left transition-colors', selected ? 'border-primary bg-primary/10' : 'border-border bg-surface', !ok && 'opacity-40')}
                  >
                    <img src={c.image} alt="" className="h-16 w-full object-cover" />
                    <div className="flex flex-col gap-0.5 px-2.5 pb-2">
                      <span className="font-heading text-sm font-bold uppercase">{c.name}</span>
                      <span className="text-[11px] text-muted-foreground">{ok ? `${(marketShare(c.id) * 100).toFixed(0)}% of market · ${CUSTOMER_GROUPS[c.customer].name}` : c.requiresTech ? `Research: ${TECH_MAP[c.requiresTech].name}` : `From ${c.unlockYear}`}</span>
                    </div>
                  </button>
                )
              })}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{CATEGORY_MAP[draft.category].description}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Strong regions:{' '}
              {REGIONS.filter((r) => (r.prefs[draft.category] ?? 1) >= 1.3)
                .map((r) => r.name)
                .join(', ') || 'none in particular'}
            </p>
          </Panel>
        </>
      )}

      {tab === 'Chassis' && (
        <>
          <Panel title="Frame">
            <OptionGrid options={opts(FRAMES)} value={draft.frame} onChange={(v) => set('frame', v as FrameType)} />
          </Panel>
          <Panel title="Frame material">
            <OptionGrid options={opts(FRAME_MATERIALS)} value={draft.frameMaterial} onChange={(v) => set('frameMaterial', v as FrameMaterial)} cols={3} />
          </Panel>
          <Panel title="Front suspension">
            <OptionGrid options={opts(FORKS)} value={draft.fork} onChange={(v) => set('fork', v as ForkType)} />
          </Panel>
          <Panel title="Rear suspension">
            <OptionGrid options={opts(SHOCKS)} value={draft.shock} onChange={(v) => set('shock', v as ShockType)} />
          </Panel>
        </>
      )}

      {tab === 'Running gear' && (
        <>
          <Panel title="Front brake">
            <OptionGrid options={opts(FRONT_BRAKES)} value={draft.frontBrake} onChange={(v) => set('frontBrake', v as FrontBrake)} />
            <label className="mt-3 flex items-center justify-between rounded-lg bg-surface px-3 py-2 text-sm">
              <span>Rear disc brake {!game.unlockedTech.includes('disc_brake') && <span className="text-xs text-warning">(needs Disc Brake)</span>}</span>
              <input type="checkbox" checked={draft.rearDisc} disabled={!game.unlockedTech.includes('disc_brake')} onChange={(e) => set('rearDisc', e.target.checked)} className="size-5 accent-primary" />
            </label>
          </Panel>
          <Panel title="ABS">
            <OptionGrid options={opts(ABS_OPTIONS)} value={draft.abs} onChange={(v) => set('abs', v as AbsType)} cols={3} />
          </Panel>
          <Panel title="Wheels">
            <OptionGrid options={opts(WHEELS)} value={draft.wheels} onChange={(v) => set('wheels', v as WheelType)} cols={3} />
          </Panel>
          <Panel title="Tyres">
            <OptionGrid options={opts(TIRES)} value={draft.tires} onChange={(v) => set('tires', v as TireType)} cols={3} />
          </Panel>
          <Panel title="Gearbox">
            <OptionGrid
              options={opts(GEARBOXES).map((o) => ({ ...o, locked: o.locked || (isEv ? o.id !== 'single' : o.id === 'single'), lockedReason: isEv && o.id !== 'single' ? 'Electric' : !isEv && o.id === 'single' ? 'EV only' : o.lockedReason }))}
              value={draft.gearbox}
              onChange={(v) => set('gearbox', v as Gearbox)}
              cols={3}
            />
          </Panel>
        </>
      )}

      {tab === 'Body & tech' && (
        <>
          <Panel title="Bodywork">
            <OptionGrid options={opts(FAIRINGS)} value={draft.fairing} onChange={(v) => set('fairing', v as Fairing)} />
          </Panel>
          <Panel title="Electronics">
            <div className="grid grid-cols-2 gap-2">
              {ELECTRONICS.map((o) => {
                const ok = optionAvailable(o, game.unlockedTech, game.year)
                const on = draft.electronics.includes(o.id)
                return (
                  <button
                    key={o.id}
                    type="button"
                    disabled={!ok}
                    aria-pressed={on}
                    onClick={() => {
                      sfx.tap()
                      set('electronics', on ? draft.electronics.filter((x) => x !== o.id) : [...draft.electronics, o.id])
                    }}
                    className={cn('flex flex-col items-start gap-0.5 rounded-lg border p-2.5 text-left', on ? 'border-accent bg-accent/10' : 'border-border bg-surface', !ok && 'opacity-40')}
                  >
                    <span className="font-heading text-sm font-bold uppercase">{o.name}</span>
                    <span className="text-[11px] text-muted-foreground">{ok ? o.description : `Research: ${TECH_MAP[o.tech!].name}`}</span>
                    <span className="font-mono text-[11px]">+{formatMoney(o.cost)}</span>
                  </button>
                )
              })}
            </div>
          </Panel>
          <Panel title="Build quality">
            <Segmented options={QUALITY_TIERS.map((q) => ({ id: String(q.level), label: q.name }))} value={String(draft.quality)} onChange={(v) => set('quality', Number(v))} />
            <p className="mt-2 text-xs text-muted-foreground">
              Cost ×{QUALITY_TIERS[draft.quality - 1].costMult} · reliability {QUALITY_TIERS[draft.quality - 1].reliability >= 0 ? '+' : ''}
              {QUALITY_TIERS[draft.quality - 1].reliability} · style {QUALITY_TIERS[draft.quality - 1].style >= 0 ? '+' : ''}
              {QUALITY_TIERS[draft.quality - 1].style}
            </p>
          </Panel>
        </>
      )}

      {tab === 'Paint' && (
        <>
          <Panel title="Paint">
            <div className="flex flex-wrap gap-2">
              {PAINT_COLORS.map((c) => (
                <button key={c.hex} type="button" aria-label={c.name} aria-pressed={draft.paint === c.hex} onClick={() => set('paint', c.hex)} className={cn('size-10 rounded-full border-2', draft.paint === c.hex ? 'border-foreground' : 'border-transparent')} style={{ backgroundColor: c.hex }} />
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{PAINT_COLORS.find((c) => c.hex === draft.paint)?.name}</p>
          </Panel>
          <Panel title="Accent">
            <div className="flex flex-wrap gap-2">
              {PAINT_COLORS.map((c) => (
                <button key={c.hex} type="button" aria-label={c.name} aria-pressed={draft.accent === c.hex} onClick={() => set('accent', c.hex)} className={cn('size-8 rounded-full border-2', draft.accent === c.hex ? 'border-foreground' : 'border-transparent')} style={{ backgroundColor: c.hex }} />
              ))}
            </div>
          </Panel>
          <Panel title="Finish">
            <Segmented
              options={[
                { id: 'gloss', label: 'Gloss' },
                { id: 'matte', label: 'Matte' },
                { id: 'metallic', label: 'Metallic' },
              ]}
              value={draft.finish}
              onChange={(v) => set('finish', v as Finish)}
            />
          </Panel>
        </>
      )}

      </motion.div>
      </AnimatePresence>
      </div>

      <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur lg:col-span-2">
        <GButton block size="lg" disabled={game.cash < stats.devCost} onClick={commit}>
          {isTrim ? 'Add trim' : base ? 'Facelift' : 'Develop'} {name} · {formatMoney(stats.devCost)}
        </GButton>
        {game.cash < stats.devCost && <p className="mt-1 text-center text-xs text-destructive">Not enough cash.</p>}
      </div>
    </div>
  )
}

const DELTA_KEYS: { key: keyof Pick<BikeStats, 'overall' | 'handling' | 'comfort' | 'braking' | 'reliability' | 'style' | 'tech' | 'safety' | 'weight' | 'topSpeed'>; label: string; invert?: boolean }[] = [
  { key: 'overall', label: 'Score' },
  { key: 'handling', label: 'Handling' },
  { key: 'comfort', label: 'Comfort' },
  { key: 'braking', label: 'Braking' },
  { key: 'reliability', label: 'Reliability' },
  { key: 'style', label: 'Style' },
  { key: 'tech', label: 'Tech' },
  { key: 'safety', label: 'Safety' },
  { key: 'weight', label: 'Weight', invert: true },
  { key: 'topSpeed', label: 'Top speed' },
]

function DeltaBadges({ stats }: { stats: BikeStats }) {
  const prev = useRef(stats)
  const [badges, setBadges] = useState<{ id: number; label: string; delta: number; good: boolean }[]>([])
  const seq = useRef(0)
  useEffect(() => {
    const p = prev.current
    prev.current = stats
    const next = DELTA_KEYS.map((k) => ({ k, d: Math.round(stats[k.key] - p[k.key]) }))
      .filter((x) => x.d !== 0)
      .slice(0, 4)
      .map((x) => ({ id: ++seq.current, label: x.k.label, delta: x.d, good: x.k.invert ? x.d < 0 : x.d > 0 }))
    if (next.length === 0) return
    setBadges(next)
    const t = window.setTimeout(() => setBadges([]), 1600)
    return () => window.clearTimeout(t)
  }, [stats])
  return (
    <AnimatePresence>
      {badges.map((b, i) => (
        <motion.span key={b.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ delay: i * 0.05, duration: 0.2 }} className={cn('rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums backdrop-blur', b.good ? 'bg-accent/20 text-accent' : 'bg-destructive/20 text-destructive')}>
          {b.label} {b.delta > 0 ? '+' : ''}
          {b.delta}
        </motion.span>
      ))}
    </AnimatePresence>
  )
}
