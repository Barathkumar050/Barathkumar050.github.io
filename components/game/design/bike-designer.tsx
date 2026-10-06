'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useGame } from '@/lib/game/store'
import { calcBikeStats, defaultBikeName, fairPrice } from '@/lib/game/sim/bike'
import { layoutLabel } from '@/lib/game/sim/engine'
import { formatMoney, uid } from '@/lib/game/sim/tick'
import { ABS_OPTIONS, ELECTRONICS, EXHAUSTS, FAIRINGS, FORKS, FRAMES, FRAME_MATERIALS, FRONT_BRAKES, GEARBOXES, PAINT_COLORS, QUALITY_TIERS, SHOCKS, TIRES, WHEELS, optionAvailable, type PartOption } from '@/lib/game/data/parts'
import { CATEGORIES, CATEGORY_MAP, CUSTOMER_GROUPS, REGIONS, interpolateCurve } from '@/lib/game/data/world'
import { TECH_MAP } from '@/lib/game/data/tech'
import { BUILD_STAGES, FULL_BUILD, type BuildStage } from '@/lib/game/spec'
import type { AbsType, BikeCategory, BikeDesign, ExhaustType, Fairing, Finish, ForkType, FrameMaterial, FrameType, FrontBrake, Gearbox, ShockType, TireType, WheelType } from '@/lib/game/types'
import { CashIcon, GButton, IconRail, PartRow, Pill, Segmented, Stepper, type PartCardData } from '../ui'
import { DesignerStage } from './designer-stage'
import { DesignerSpecs } from './designer-specs'
import { sfx } from '@/lib/game/audio'
import { Check, Cog, Cpu, Disc3, Flame, Frame, Lock, MoveVertical, Palette, CircleDot, Wind, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

type Draft = Omit<BikeDesign, 'stats' | 'id' | 'status' | 'devMonthsLeft' | 'launchedYear' | 'price' | 'unitsSold' | 'revenue' | 'inventory' | 'review' | 'lastMonthSales' | 'recallCount'>

type Section = BuildStage

const SECTIONS: { id: Section; label: string; icon: ReactNode }[] = [
  { id: 'engine', label: 'Engine & category', icon: <Cog className="size-5" /> },
  { id: 'exhaust', label: 'Exhaust', icon: <Flame className="size-5" /> },
  { id: 'chassis', label: 'Frame', icon: <Frame className="size-5" /> },
  { id: 'suspension', label: 'Suspension', icon: <MoveVertical className="size-5" /> },
  { id: 'brakes', label: 'Brakes', icon: <Disc3 className="size-5" /> },
  { id: 'wheels', label: 'Wheels & tyres', icon: <CircleDot className="size-5" /> },
  { id: 'body', label: 'Bodywork & drivetrain', icon: <Wind className="size-5" /> },
  { id: 'electronics', label: 'Electronics', icon: <Cpu className="size-5" /> },
  { id: 'paint', label: 'Paint', icon: <Palette className="size-5" /> },
]

const SECTION_TITLES: Record<Section, string> = {
  engine: 'Choose a platform',
  exhaust: 'Exhaust system',
  chassis: 'Frame',
  suspension: 'Suspension',
  brakes: 'Brakes',
  wheels: 'Wheels & tyres',
  body: 'Bodywork & drivetrain',
  electronics: 'Rider aids & electronics',
  paint: 'Paint shop',
}

export function BikeDesigner({ baseId, mode, onClose }: { baseId?: string; mode?: 'facelift' | 'trim'; onClose: () => void }) {
  const game = useGame((s) => s.game)!
  const addBike = useGame((s) => s.addBike)
  const showToast = useGame((s) => s.showToast)
  const engines = game.engines
  const base = baseId ? game.bikes.find((b) => b.id === baseId) : undefined
  const isTrim = mode === 'trim' && !!base

  const [section, setSectionRaw] = useState<Section>(isTrim ? 'body' : 'engine')
  // Furthest section the player has opened: the 3D stage builds the bike up to here, CCT-style.
  const [reached, setReached] = useState(() => (base ? FULL_BUILD : 0))
  const setSection = (s: Section) => {
    setSectionRaw(s)
    setReached((r) => Math.max(r, BUILD_STAGES.indexOf(s)))
  }
  const [draft, setDraft] = useState<Draft>(() =>
    base
      ? isTrim
        ? { ...structuredClone(base), exhaust: base.exhaust ?? 'stock', name: `${base.name.replace(/ (S|R|GT|X)$/, '')} ${['S', 'R', 'GT', 'X'][game.bikes.filter((b) => b.name.startsWith(base.name.split(' ')[0])).length % 4]}` }
        : { ...structuredClone(base), exhaust: base.exhaust ?? 'stock', name: base.name.replace(/ Gen \d+$/, '') + ` Gen ${base.generation + 1}`, generation: base.generation + 1 }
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
          exhaust: 'stock',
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
  const available = (o: PartOption) => optionAvailable(o, game.unlockedTech, game.year)
  const lockReason = (o: PartOption) => (o.tech ? `Research ${TECH_MAP[o.tech]?.name ?? o.tech}` : o.year ? `From ${o.year}` : 'Locked')

  const cards = <T extends string>(list: PartOption<T>[], folder: string): PartCardData<T>[] =>
    list.map((o) => {
      const ok = available(o)
      return { id: o.id, name: o.name, image: `/parts/${folder}/${o.id}.webp`, price: o.cost > 0 ? formatMoney(o.cost) : undefined, meta: o.description, locked: !ok, lockedReason: ok ? undefined : lockReason(o) }
    })

  const stepper = <T extends string>(label: string, list: PartOption<T>[], value: T, onChange: (v: T) => void, extra?: (o: PartOption<T>) => string) => {
    const open = list.filter(available)
    const idx = Math.max(0, open.findIndex((o) => o.id === value))
    const current = open[idx] ?? list.find((o) => o.id === value) ?? list[0]
    return (
      <Stepper
        label={label}
        value={
          <span className="flex items-baseline gap-2">
            {current.name}
            {extra && <span className="text-[11px] text-foreground/60">{extra(current)}</span>}
          </span>
        }
        canPrev={idx > 0}
        canNext={idx < open.length - 1}
        onPrev={() => onChange(open[idx - 1].id)}
        onNext={() => onChange(open[idx + 1].id)}
      />
    )
  }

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
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <Cog className="size-10 text-foreground/50" />
        <p className="font-display text-2xl uppercase">No engine yet</p>
        <p className="max-w-xs text-sm text-foreground/70">Every bike is built around a motor. Design an engine first, then come back here.</p>
        <GButton variant="secondary" onClick={onClose}>
          Back to studio
        </GButton>
      </div>
    )
  }

  const swapKey = [draft.engineId, draft.exhaust, draft.category, draft.fairing, draft.wheels, draft.tires, draft.frame, draft.frameMaterial, draft.fork, draft.shock, draft.frontBrake, draft.rearDisc, draft.electronics.join('.'), draft.paint, draft.accent, draft.finish, reached].join('|')
  const canAfford = game.cash >= stats.devCost
  const nextSection = SECTIONS[BUILD_STAGES.indexOf(section) + 1]?.id

  return (
    <div className="-m-4 flex min-h-full flex-col gap-3 p-3 sm:-m-5 sm:p-4 lg:h-[calc(100%+2.5rem)] lg:min-h-0">
      <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
        <IconRail items={SECTIONS} value={section} onChange={setSection} label="Design sections" />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <DesignerStage
            category={draft.category}
            paint={draft.paint}
            finish={draft.finish}
            stats={stats}
            swapKey={swapKey}
            buildStage={reached}
            stageLabel={reached < FULL_BUILD ? `${SECTIONS[reached].label} · step ${reached + 1} of ${SECTIONS.length}` : undefined}
            className="h-72 shrink-0 sm:h-80 lg:min-h-0 lg:flex-1"
            spec3d={{
              category: draft.category,
              paint: draft.paint,
              accent: draft.accent,
              finish: draft.finish,
              fairing: draft.fairing,
              exhaust: draft.exhaust,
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
            overlayTop={
              <>
                <span className="text-[11px] uppercase tracking-widest text-foreground/60">{base ? (isTrim ? `Trim of ${base.name}` : `Facelift of ${base.name}`) : 'New model'}</span>
                <input
                  value={draft.name}
                  onChange={(e) => set('name', e.target.value.slice(0, 28))}
                  placeholder={name}
                  aria-label="Model name"
                  className="font-display w-full max-w-[16rem] bg-transparent text-2xl uppercase tracking-wide outline-none placeholder:text-foreground/70 focus:text-accent sm:max-w-xs sm:text-3xl"
                />
              </>
            }
            overlayBottom={
              <div className="flex flex-wrap items-center gap-1.5">
                <Pill tone="primary">{CATEGORY_MAP[draft.category].name}</Pill>
                <Pill tone={isEv ? 'ev' : 'muted'}>{engine.name}</Pill>
                <Pill>{QUALITY_TIERS[draft.quality - 1].name}</Pill>
              </div>
            }
          />

          <section aria-label={SECTION_TITLES[section]} className="glass flex flex-col gap-3 rounded-3xl p-3 sm:p-4 lg:max-h-[46%] lg:shrink-0 lg:overflow-y-auto lg:scrollbar-none">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={section} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="flex flex-col gap-3">
                <h2 className="font-display text-xl uppercase tracking-wide">{SECTION_TITLES[section]}</h2>

                {section === 'engine' && (
                  <>
                    <Label>Engine</Label>
                    <PartRow
                      label="Engine"
                      value={draft.engineId}
                      parts={engines.map((e) => ({
                        id: e.id,
                        name: e.name,
                        image: e.type === 'electric' ? undefined : `/parts/engines/${e.layout}.webp`,
                        price: formatMoney(e.stats.unitCost),
                        meta: e.status === 'developing' ? `Ready in ${e.devMonthsLeft} mo · ${e.stats.hp} hp` : e.type === 'electric' ? `${e.motorKw} kW · ${e.batteryKwh} kWh` : `${layoutLabel(e.layout, e.cylinders)} ${e.stats.displacement}cc · ${e.stats.hp} hp`,
                      }))}
                      onChange={(v) => {
                        const en = engines.find((e) => e.id === v)!
                        setDraft((d) => ({ ...d, engineId: v, gearbox: en.type === 'electric' ? 'single' : d.gearbox === 'single' ? '5' : d.gearbox, category: en.type === 'electric' && d.category !== 'electric' && d.category !== 'scooter' ? 'electric' : d.category }))
                      }}
                    />
                    <Label>Category</Label>
                    <PartRow
                      label="Category"
                      value={draft.category}
                      parts={CATEGORIES.map((c) => {
                        const ok = categoryOk(c)
                        return {
                          id: c.id,
                          name: c.name,
                          image: c.image,
                          meta: ok ? `${(marketShare(c.id) * 100).toFixed(0)}% of market · ${CUSTOMER_GROUPS[c.customer].name}` : undefined,
                          locked: !ok,
                          lockedReason: ok ? undefined : c.requiresTech ? `Research ${TECH_MAP[c.requiresTech].name}` : `From ${c.unlockYear}`,
                        }
                      })}
                      onChange={(v) => set('category', v as BikeCategory)}
                    />
                    <p className="text-xs leading-relaxed text-foreground/70">
                      {CATEGORY_MAP[draft.category].description} Strong regions:{' '}
                      {REGIONS.filter((r) => (r.prefs[draft.category] ?? 1) >= 1.3)
                        .map((r) => r.name)
                        .join(', ') || 'none in particular'}
                      .
                    </p>
                  </>
                )}

                {section === 'exhaust' && (
                  <>
                    {isEv ? (
                      <p className="text-sm leading-relaxed text-foreground/70">Electric drivetrains have no exhaust. Spend the budget elsewhere.</p>
                    ) : (
                      <>
                        <PartRow label="Exhaust" parts={cards(EXHAUSTS, 'exhausts')} value={draft.exhaust} onChange={(v) => set('exhaust', v as ExhaustType)} />
                        <p className="text-xs leading-relaxed text-foreground/70">The exhaust shapes the sound of the bike as much as its power. Open systems add style and horsepower but cost comfort and annoy the neighbours.</p>
                      </>
                    )}
                  </>
                )}

                {section === 'chassis' && (
                  <>
                    <PartRow label="Frame" parts={cards(FRAMES, 'frames')} value={draft.frame} onChange={(v) => set('frame', v as FrameType)} />
                    {stepper('Frame material', FRAME_MATERIALS, draft.frameMaterial, (v) => set('frameMaterial', v as FrameMaterial), (o) => `${o.weight > 0 ? '+' : ''}${o.weight} kg`)}
                  </>
                )}

                {section === 'suspension' && (
                  <>
                    <Label>Front</Label>
                    <PartRow label="Front suspension" parts={cards(FORKS, 'forks')} value={draft.fork} onChange={(v) => set('fork', v as ForkType)} />
                    <Label>Rear</Label>
                    <PartRow label="Rear suspension" parts={cards(SHOCKS, 'shocks')} value={draft.shock} onChange={(v) => set('shock', v as ShockType)} />
                  </>
                )}

                {section === 'brakes' && (
                  <>
                    <PartRow label="Front brake" parts={cards(FRONT_BRAKES, 'brakes')} value={draft.frontBrake} onChange={(v) => set('frontBrake', v as FrontBrake)} />
                    <div className="grid gap-2 sm:grid-cols-2">
                      {stepper('ABS', ABS_OPTIONS, draft.abs, (v) => set('abs', v as AbsType))}
                      <ToggleRow
                        label="Rear disc brake"
                        on={draft.rearDisc}
                        locked={!game.unlockedTech.includes('disc_brake')}
                        lockedReason="Research Disc Brake"
                        description="+4 braking"
                        onToggle={() => set('rearDisc', !draft.rearDisc)}
                      />
                    </div>
                  </>
                )}

                {section === 'wheels' && (
                  <>
                    <Label>Wheels</Label>
                    <PartRow label="Wheels" parts={cards(WHEELS, 'wheels')} value={draft.wheels} onChange={(v) => set('wheels', v as WheelType)} />
                    <Label>Tyres</Label>
                    <PartRow label="Tyres" parts={cards(TIRES, 'tires')} value={draft.tires} onChange={(v) => set('tires', v as TireType)} />
                  </>
                )}

                {section === 'body' && (
                  <>
                    <PartRow label="Bodywork" parts={cards(FAIRINGS, 'fairings')} value={draft.fairing} onChange={(v) => set('fairing', v as Fairing)} />
                    <div className="grid gap-2 sm:grid-cols-2">
                      {stepper(
                        'Gearbox',
                        GEARBOXES.filter((g) => (isEv ? g.id === 'single' : g.id !== 'single')),
                        draft.gearbox,
                        (v) => set('gearbox', v as Gearbox),
                      )}
                      <Stepper
                        label="Build quality"
                        numeric
                        value={
                          <span className="flex items-baseline gap-2">
                            {QUALITY_TIERS[draft.quality - 1].name}
                            <span className="text-[11px] text-foreground/60">cost ×{QUALITY_TIERS[draft.quality - 1].costMult}</span>
                          </span>
                        }
                        canPrev={draft.quality > 1}
                        canNext={draft.quality < QUALITY_TIERS.length}
                        onPrev={() => set('quality', draft.quality - 1)}
                        onNext={() => set('quality', draft.quality + 1)}
                      />
                    </div>
                  </>
                )}

                {section === 'electronics' && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                    {ELECTRONICS.map((o, i) => {
                      const ok = available(o)
                      const on = draft.electronics.includes(o.id)
                      return (
                        <ToggleRow
                          key={o.id}
                          index={i}
                          label={o.name}
                          description={ok ? o.description : undefined}
                          on={on}
                          locked={!ok}
                          lockedReason={lockReason(o)}
                          price={formatMoney(o.cost)}
                          onToggle={() => set('electronics', on ? draft.electronics.filter((x) => x !== o.id) : [...draft.electronics, o.id])}
                        />
                      )
                    })}
                  </div>
                )}

                {section === 'paint' && (
                  <>
                    <Label>Body colour · {PAINT_COLORS.find((c) => c.hex === draft.paint)?.name}</Label>
                    <Swatches value={draft.paint} onChange={(v) => set('paint', v)} size="lg" />
                    <Label>Accent · {PAINT_COLORS.find((c) => c.hex === draft.accent)?.name}</Label>
                    <Swatches value={draft.accent} onChange={(v) => set('accent', v)} size="sm" />
                    <Label>Finish</Label>
                    <Segmented
                      options={[
                        { id: 'gloss', label: 'Gloss' },
                        { id: 'matte', label: 'Matte' },
                        { id: 'metallic', label: 'Metallic' },
                      ]}
                      value={draft.finish}
                      onChange={(v) => set('finish', v as Finish)}
                      className="max-w-sm"
                    />
                  </>
                )}
              </motion.div>
            </AnimatePresence>
            {nextSection && (
              <div className="flex justify-end">
                <GButton
                  variant="secondary"
                  onClick={() => {
                    sfx.tap()
                    setSection(nextSection)
                  }}
                >
                  Next: {SECTION_TITLES[nextSection]}
                </GButton>
              </div>
            )}
          </section>
        </div>

        <DesignerSpecs stats={stats} suggested={suggested} isEv={isEv} isTrim={isTrim} className="lg:w-80 lg:shrink-0 lg:overflow-y-auto lg:scrollbar-none" />
      </div>

      <footer className="flex shrink-0 flex-col items-center gap-1 sm:flex-row sm:justify-between">
        <p className="text-xs text-foreground/70">
          {isTrim ? 'Trims reuse the base platform and ship in a fraction of the time.' : base ? 'A facelift keeps the nameplate and resets the review clock.' : `Development takes ${stats.devMonths} months and ties up your engineers.`}
        </p>
        <GButton size="lg" disabled={!canAfford} onClick={commit} className="w-full sm:w-auto sm:min-w-72">
          {isTrim ? 'Add trim' : base ? 'Facelift' : 'Develop'} · <CashIcon /> {formatMoney(stats.devCost)}
        </GButton>
        {!canAfford && <p className="text-xs text-destructive sm:order-first">Not enough cash.</p>}
      </footer>
    </div>
  )
}

function Label({ children }: { children: ReactNode }) {
  return <span className="text-[11px] uppercase tracking-widest text-foreground/60">{children}</span>
}

function ToggleRow({ label, description, on, locked, lockedReason, price, onToggle, index = 0 }: { label: string; description?: string; on: boolean; locked?: boolean; lockedReason?: string; price?: string; onToggle: () => void; index?: number }) {
  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={locked}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3) }}
      whileTap={locked ? undefined : { scale: 0.97 }}
      onClick={() => {
        sfx.tap()
        onToggle()
      }}
      className={cn('relative flex min-h-16 items-center gap-3 rounded-2xl p-3 text-left transition-shadow', on ? 'glass-strong ring-2 ring-white/80' : 'glass', locked && 'opacity-60')}
    >
      <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', on ? 'money-fill' : 'bg-black/25')}>{locked ? <Lock className="size-4" /> : on ? <Check className="size-4" /> : <Zap className="size-4 text-foreground/60" />}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[13px] font-medium">{label}</span>
        <span className={cn('truncate text-[11px]', locked ? 'text-gold' : 'text-foreground/60')}>{locked ? lockedReason : description}</span>
      </span>
      {price && !locked && (
        <span className="flex shrink-0 items-center gap-1 text-[12px] font-semibold tabular-nums">
          <CashIcon className="h-3 w-4" /> {price}
        </span>
      )}
    </motion.button>
  )
}

function Swatches({ value, onChange, size }: { value: string; onChange: (hex: string) => void; size: 'sm' | 'lg' }) {
  return (
    <div role="radiogroup" className="flex flex-wrap gap-2.5">
      {PAINT_COLORS.map((c, i) => {
        const selected = value === c.hex
        return (
          <motion.button
            key={c.hex}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={c.name}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.025, type: 'spring', stiffness: 400, damping: 22 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              sfx.tap()
              onChange(c.hex)
            }}
            className={cn('relative rounded-full shadow-[inset_0_-4px_8px_rgba(0,0,0,0.35),0_4px_10px_rgba(0,0,0,0.35)] ring-offset-2 ring-offset-transparent transition-shadow', size === 'lg' ? 'size-11' : 'size-8', selected && 'ring-2 ring-white')}
            style={{ backgroundColor: c.hex }}
          >
            <span className="absolute top-1 left-1.5 h-1/4 w-1/2 rounded-full bg-white/45 blur-[1px]" aria-hidden />
            {selected && <Check className={cn('absolute inset-0 m-auto drop-shadow', size === 'lg' ? 'size-5' : 'size-4', ['#e9ecef', '#f2c230', '#a9b1ba'].includes(c.hex) ? 'text-black/70' : 'text-white')} />}
          </motion.button>
        )
      })}
    </div>
  )
}
