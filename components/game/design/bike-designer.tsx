'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useGame } from '@/lib/game/store'
import { calcBikeStats, defaultBikeName, fairPrice } from '@/lib/game/sim/bike'
import { engineSoundFor, layoutLabel } from '@/lib/game/sim/engine'
import { formatMoney, uid } from '@/lib/game/sim/tick'
import { ABS_OPTIONS, ELECTRONICS, EXHAUSTS, FAIRINGS, FORKS, FRAMES, FRAME_MATERIALS, FRONT_BRAKES, GEARBOXES, PAINT_COLORS, QUALITY_TIERS, SHOCKS, TIRES, WHEELS, optionAvailable, type PartOption } from '@/lib/game/data/parts'
import { CATEGORIES, CATEGORY_MAP, CUSTOMER_GROUPS, REGIONS, interpolateCurve } from '@/lib/game/data/world'
import { TECH_MAP } from '@/lib/game/data/tech'
import { BUILD_STAGES, type BuildStage } from '@/lib/game/spec'
import type { AbsType, BikeCategory, BikeDesign, BikeStats, EngineDesign, ExhaustType, Fairing, Finish, ForkType, FrameMaterial, FrameType, FrontBrake, Gearbox, ShockType, TireType, WheelType } from '@/lib/game/types'
import { CashIcon, GButton, Segmented } from '../ui'
import { AnimatedNumber } from '../motion'
import { BikeStage, CostPrice, OptionCard, RangeBar, Scene, SpecRows, StageArrow, StepTabs, type SceneKind } from './scene'
import { setEngineRpm, sfx, startEngine, stopEngine, type EngineSoundKind } from '@/lib/game/audio'
import { Armchair, Check, Compass, Cpu, Disc3, Flame, Fuel, Gauge, Lock, Shield, Sparkles, Timer, Volume2, VolumeX, Weight, Wrench, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

type Draft = Omit<BikeDesign, 'stats' | 'id' | 'status' | 'devMonthsLeft' | 'launchedYear' | 'price' | 'unitsSold' | 'revenue' | 'inventory' | 'review' | 'lastMonthSales' | 'recallCount'>

type Section = BuildStage | 'production'
const SECTIONS: Section[] = [...BUILD_STAGES, 'production']

const STEP_LABELS: Record<Section, string> = {
  engine: 'Body selection',
  exhaust: 'Exhaust',
  chassis: 'Frame',
  suspension: 'Suspension',
  brakes: 'Brakes',
  wheels: 'Wheels',
  body: 'Bodywork',
  electronics: 'Electronics',
  paint: 'Appearance',
  production: 'Production',
}

const SCENE_FOR: Record<Section, SceneKind> = {
  engine: 'warehouse',
  exhaust: 'blueprint',
  chassis: 'warehouse',
  suspension: 'warehouse',
  brakes: 'warehouse',
  wheels: 'warehouse',
  body: 'warehouse',
  electronics: 'warehouse',
  paint: 'paintshop',
  production: 'production',
}

export function BikeDesigner({ baseId, mode, onClose }: { baseId?: string; mode?: 'facelift' | 'trim'; onClose: () => void }) {
  const game = useGame((s) => s.game)!
  const addBike = useGame((s) => s.addBike)
  const showToast = useGame((s) => s.showToast)
  const engines = game.engines
  const base = baseId ? game.bikes.find((b) => b.id === baseId) : undefined
  const isTrim = mode === 'trim' && !!base

  const [section, setSectionRaw] = useState<Section>(isTrim ? 'body' : 'engine')
  const [reached, setReached] = useState(() => (base ? SECTIONS.length - 1 : 0))
  const setSection = (s: Section) => {
    setSectionRaw(s)
    setReached((r) => Math.max(r, SECTIONS.indexOf(s)))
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
    if (isTrim) return { ...s, devMonths: Math.max(1, Math.ceil(s.devMonths * 0.45)), devCost: Math.round(s.devCost * 0.4) }
    return s
  }, [draft, engine, ctx, game.year, isTrim])
  const suggested = stats ? fairPrice(draft.category, stats.overall, game.year) : 0
  // eslint-disable-next-line react-hooks/exhaustive-deps -- defaultBikeName is random; only regenerate when category or engine changes
  const fallbackName = useMemo(() => (engine ? defaultBikeName(draft.category, engine.stats.displacement, draft.generation) : 'New model'), [draft.category, engine?.id, draft.generation])
  const name = draft.name || fallbackName
  const deltas = useDeltas(stats)

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))
  const available = (o: PartOption) => optionAvailable(o, game.unlockedTech, game.year)
  const lockReason = (o: PartOption) => (o.tech ? `Research ${TECH_MAP[o.tech]?.name ?? o.tech}` : o.year ? `From ${o.year}` : 'Locked')
  const categoryOk = (c: (typeof CATEGORIES)[number]) => game.year >= c.unlockYear && (!c.requiresTech || game.unlockedTech.includes(c.requiresTech))
  const isEv = engine?.type === 'electric'
  const marketShare = (c: BikeCategory) => interpolateCurve(CATEGORY_MAP[c].demandCurve, game.year)

  /** CCT-style option card over a PartOption list; locked options stay visible with a padlock. */
  const option = <T extends string>(label: string, list: PartOption<T>[], value: T, onChange: (v: T) => void, folder?: string, hint?: string) => {
    const idx = Math.max(0, list.findIndex((o) => o.id === value))
    const cur = list[idx]
    const locked = !available(cur)
    return (
      <OptionCard
        key={label}
        label={label}
        value={cur.name}
        index={idx}
        total={list.length}
        image={folder ? `/parts/${folder}/${cur.id}.webp` : undefined}
        locked={locked}
        lockedReason={locked ? lockReason(cur) : undefined}
        price={cur.cost > 0 ? formatMoney(cur.cost) : undefined}
        hint={hint ?? cur.description}
        onPrev={() => onChange(list[idx - 1].id)}
        onNext={() => onChange(list[idx + 1].id)}
      />
    )
  }

  /** Anything currently selected that the company has not researched yet. */
  const lockedPicks = useMemo(() => {
    const picks: string[] = []
    const check = (list: PartOption[], v: string) => {
      const o = list.find((x) => x.id === v)
      if (o && !available(o)) picks.push(o.name)
    }
    check(EXHAUSTS, draft.exhaust)
    check(FRAMES, draft.frame)
    check(FRAME_MATERIALS, draft.frameMaterial)
    check(FORKS, draft.fork)
    check(SHOCKS, draft.shock)
    check(FRONT_BRAKES, draft.frontBrake)
    check(ABS_OPTIONS, draft.abs)
    check(WHEELS, draft.wheels)
    check(TIRES, draft.tires)
    check(FAIRINGS, draft.fairing)
    check(GEARBOXES, draft.gearbox)
    if (!categoryOk(CATEGORY_MAP[draft.category])) picks.push(CATEGORY_MAP[draft.category].name)
    return picks
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, game.unlockedTech, game.year])

  const commit = () => {
    if (!engine || !stats) return
    if (lockedPicks.length) {
      sfx.error()
      showToast(`Research needed: ${lockedPicks[0]}`)
      return
    }
    const finalName = name.trim()
    const bike: BikeDesign = { ...draft, name: finalName, id: uid(), status: 'developing', devMonthsLeft: stats.devMonths, launchedYear: game.year, price: suggested, unitsSold: 0, revenue: 0, inventory: 0, review: null, lastMonthSales: 0, recallCount: 0, stats }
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
        <Wrench className="size-10 text-foreground/50" />
        <p className="font-display text-2xl uppercase">No engine yet</p>
        <p className="max-w-xs text-sm text-foreground/70">Every bike is built around a motor. Design an engine first, then come back here.</p>
        <GButton variant="secondary" onClick={onClose}>
          Back to studio
        </GButton>
      </div>
    )
  }

  const sectionIdx = SECTIONS.indexOf(section)
  const nextSection = SECTIONS[sectionIdx + 1]
  const canAfford = game.cash >= stats.devCost
  const renderStage = section === 'engine' || section === 'body' || section === 'electronics' ? 'primer' : section === 'paint' || section === 'production' ? 'painted' : 'chassis'
  const catIdx = CATEGORIES.findIndex((c) => c.id === draft.category)
  const catDef = CATEGORY_MAP[draft.category]
  const swapKey = [draft.frame, draft.fork, draft.wheels, draft.tires, draft.fairing, draft.exhaust, draft.engineId].join('|')

  const specRows = [
    { icon: <Zap className="size-4" />, label: 'Power', value: engine.stats.hp, unit: 'hp' },
    { icon: <Gauge className="size-4" />, label: 'Top speed', value: <AnimatedNumber value={stats.topSpeed} />, unit: 'km/h', delta: deltas.topSpeed },
    { icon: <Timer className="size-4" />, label: '0-100', value: stats.accel.toFixed(1), unit: 'sec' },
    { icon: <Weight className="size-4" />, label: 'Weight', value: <AnimatedNumber value={stats.weight} />, unit: 'kg', delta: deltas.weight, invert: true },
    { icon: <Compass className="size-4" />, label: 'Handling', value: <AnimatedNumber value={stats.handling} />, unit: '%', delta: deltas.handling },
    { icon: <Armchair className="size-4" />, label: 'Comfort', value: <AnimatedNumber value={stats.comfort} />, unit: '%', delta: deltas.comfort },
    { icon: <Disc3 className="size-4" />, label: 'Braking', value: <AnimatedNumber value={stats.braking} />, unit: '%', delta: deltas.braking },
    { icon: <Wrench className="size-4" />, label: 'Reliability', value: <AnimatedNumber value={stats.reliability} />, unit: '%', delta: deltas.reliability },
    { icon: <Shield className="size-4" />, label: 'Safety', value: <AnimatedNumber value={stats.safety} />, unit: '%', delta: deltas.safety },
    { icon: <Sparkles className="size-4" />, label: 'Style', value: <AnimatedNumber value={stats.style} />, unit: '%', delta: deltas.style },
    { icon: <Cpu className="size-4" />, label: 'Tech', value: <AnimatedNumber value={stats.tech} />, unit: '%', delta: deltas.tech },
    { icon: <Fuel className="size-4" />, label: isEv ? 'Range' : 'Economy', value: isEv ? stats.range : stats.economy, unit: isEv ? 'km' : 'km/l' },
  ]

  return (
    <Scene kind={SCENE_FOR[section]} dim={section === 'paint' ? 0.08 : section === 'production' ? 0.15 : 0.22} className="-m-4 flex min-h-full flex-col sm:-m-5 lg:h-[calc(100%+2.5rem)] lg:min-h-0">
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 sm:p-4 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)_19rem] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:gap-x-4 lg:gap-y-2">
        {/* ---------- top: title / tabs / cost ---------- */}
        <div className="flex flex-col leading-tight lg:col-start-1 lg:row-start-1">
          <span className="text-[11px] uppercase tracking-widest text-foreground/60">{base ? (isTrim ? `Trim of ${base.name}` : `Facelift of ${base.name}`) : 'New bike project'}</span>
          <input
            value={draft.name}
            onChange={(e) => set('name', e.target.value.slice(0, 28))}
            placeholder={name}
            aria-label="Model name"
            className="font-heading w-full max-w-[16rem] bg-transparent text-xl font-bold uppercase tracking-wide outline-none placeholder:text-foreground/80 focus:text-cta"
          />
        </div>
        <div className="flex flex-col items-center gap-2 lg:col-start-2 lg:row-start-1">
          <StepTabs steps={SECTIONS.map((s) => ({ id: s, label: STEP_LABELS[s] }))} value={section} reached={reached} onChange={setSection} />
          <CostPrice value={formatMoney(stats.unitCost)} sub={section === 'engine' ? `Production equipment ${formatMoney(stats.devCost)}` : undefined} />
        </div>

        {/* ---------- left: specifications ---------- */}
        <aside className="hidden lg:col-start-1 lg:row-start-2 lg:flex lg:min-h-0 lg:flex-col lg:overflow-y-auto lg:scrollbar-none" aria-label="Specifications">
          <SpecRows rows={specRows} />
        </aside>

        {/* ---------- centre: stage ---------- */}
        <div className="relative flex min-h-56 flex-1 flex-col lg:col-start-2 lg:row-start-2 lg:min-h-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={section === 'exhaust' ? 'exhaust' : 'bike'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="relative flex min-h-0 flex-1">
              {section === 'exhaust' ? (
                <EngineExhaustStage layout={engine.layout} exhaust={draft.exhaust} electric={isEv} />
              ) : (
                <BikeStage category={draft.category} stage={renderStage} paint={draft.paint} finish={draft.finish} stands={renderStage !== 'painted'} swapKey={swapKey} label={section === 'engine' ? catDef.name : section === 'production' ? `${name}` : undefined} />
              )}
            </motion.div>
          </AnimatePresence>

          {section === 'engine' && (
            <>
              <StageArrow dir="prev" disabled={catIdx <= 0} onClick={() => set('category', CATEGORIES[catIdx - 1].id)} className="absolute top-1/2 left-1 -translate-y-1/2" />
              <StageArrow dir="next" disabled={catIdx >= CATEGORIES.length - 1} onClick={() => set('category', CATEGORIES[catIdx + 1].id)} className="absolute top-1/2 right-1 -translate-y-1/2" />
              <div className="pointer-events-none absolute inset-x-0 bottom-1 flex flex-col items-center gap-0.5">
                <span className="rounded-sm bg-black/40 px-2 py-0.5 text-[11px] font-bold tabular-nums">
                  {catIdx + 1} / {CATEGORIES.length}
                </span>
                <span className="font-heading text-2xl font-bold uppercase tracking-wide drop-shadow">{catDef.name}</span>
                <span className="flex gap-1">
                  {CATEGORIES.map((c) => (
                    <span key={c.id} className={cn('h-0.5 w-3 rounded-full', c.id === draft.category ? 'bg-cta' : 'bg-white/30')} />
                  ))}
                </span>
              </div>
            </>
          )}

          {section === 'production' && (
            <div className="pointer-events-none absolute top-2 left-2 flex flex-col">
              <span className="font-display text-[clamp(1.8rem,5vw,3.6rem)] leading-none uppercase text-shadow-display">
                {name} {game.year}
              </span>
              <span className="text-[12px] text-foreground/80">
                {catDef.name} · {engine.name} · {QUALITY_TIERS[draft.quality - 1].name} build
              </span>
            </div>
          )}

          {/* mobile mini specs */}
          <div className="mt-1 flex gap-1.5 overflow-x-auto scrollbar-none lg:hidden">
            {[
              ['Score', Math.round(stats.overall)],
              ['km/h', stats.topSpeed],
              ['kg', stats.weight],
              ['Handling', stats.handling],
              ['Comfort', stats.comfort],
              ['Reliab.', stats.reliability],
              ['Style', stats.style],
            ].map(([l, v]) => (
              <span key={String(l)} className="panel-dark flex shrink-0 items-baseline gap-1 rounded-md px-2 py-1 text-[11px]">
                <span className="text-foreground/65">{l}</span>
                <span className="font-bold tabular-nums">{v}</span>
              </span>
            ))}
          </div>
        </div>

        {/* ---------- right: options ---------- */}
        <section aria-label={STEP_LABELS[section]} className="flex min-h-0 flex-col gap-2 lg:col-start-3 lg:row-start-2 lg:overflow-y-auto lg:scrollbar-none">
          <div className="light-fill flex h-10 items-center justify-center rounded-md text-[13px] font-bold uppercase tracking-widest text-[#0b2d7a]">{STEP_LABELS[section]}</div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={section} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="flex flex-col gap-2">
              {section === 'engine' && (
                <>
                  <OptionCard
                    label="Engine"
                    value={engine.name}
                    index={engines.findIndex((e) => e.id === engine.id)}
                    total={engines.length}
                    image={isEv ? undefined : `/parts/engines/${engine.layout}.webp`}
                    hint={isEv ? `${engine.motorKw} kW · ${engine.batteryKwh} kWh` : `${layoutLabel(engine.layout, engine.cylinders)} ${engine.stats.displacement}cc`}
                    price={formatMoney(engine.stats.unitCost)}
                    onPrev={() => pickEngine(engines[engines.findIndex((e) => e.id === engine.id) - 1].id)}
                    onNext={() => pickEngine(engines[engines.findIndex((e) => e.id === engine.id) + 1].id)}
                  />
                  <div className="panel-dark flex flex-col gap-1 rounded-lg p-3 text-[12px] leading-relaxed text-foreground/85">
                    <span className="text-[13px] font-bold uppercase tracking-wide">{catDef.name}</span>
                    <span>{catDef.description}</span>
                    <span className="text-foreground/65">
                      {(marketShare(draft.category) * 100).toFixed(0)}% of the market · {CUSTOMER_GROUPS[catDef.customer].name}. Strong in{' '}
                      {REGIONS.filter((r) => (r.prefs[draft.category] ?? 1) >= 1.3)
                        .map((r) => r.name)
                        .join(', ') || 'no region in particular'}
                      .
                    </span>
                    {!categoryOk(catDef) && (
                      <span className="flex items-center gap-1 text-gold">
                        <Lock className="size-3" /> {catDef.requiresTech ? `Research ${TECH_MAP[catDef.requiresTech].name}` : `Available from ${catDef.unlockYear}`}
                      </span>
                    )}
                    {engine.status === 'developing' && <span className="text-gold">Engine ready in {engine.devMonthsLeft} months — the bike will wait for it.</span>}
                  </div>
                </>
              )}

              {section === 'exhaust' &&
                (isEv ? (
                  <p className="panel-dark rounded-lg p-3 text-[13px] leading-relaxed text-foreground/80">Electric drivetrains have no exhaust. Spend the budget elsewhere.</p>
                ) : (
                  <>
                    {option('Exhaust system', EXHAUSTS, draft.exhaust, (v) => set('exhaust', v as ExhaustType), 'exhausts')}
                    <ExhaustListen engine={engine} exhaust={draft.exhaust} />
                    <p className="panel-dark rounded-lg p-3 text-[12px] leading-relaxed text-foreground/75">The exhaust shapes the sound of the bike as much as its power. Open systems add style and horsepower but cost comfort and annoy the neighbours.</p>
                  </>
                ))}

              {section === 'chassis' && (
                <>
                  {option('Frame type', FRAMES, draft.frame, (v) => set('frame', v as FrameType), 'frames')}
                  {option('Frame material', FRAME_MATERIALS, draft.frameMaterial, (v) => set('frameMaterial', v as FrameMaterial), undefined, `${FRAME_MATERIALS.find((m) => m.id === draft.frameMaterial)?.weight ?? 0} kg`)}
                  <RangeBar label="Weight" value={stats.weight} max={320} min={60} format={(v) => `${Math.round(v)} kg`} icon={<Weight className="size-3.5" />} className="panel-dark rounded-lg p-3" />
                </>
              )}

              {section === 'suspension' && (
                <>
                  {option('Front suspension', FORKS, draft.fork, (v) => set('fork', v as ForkType), 'forks')}
                  {option('Rear suspension', SHOCKS, draft.shock, (v) => set('shock', v as ShockType), 'shocks')}
                  <RangeBar label="Handling" value={stats.handling} max={100} format={(v) => `${Math.round(v)}%`} icon={<Compass className="size-3.5" />} className="panel-dark rounded-lg p-3" />
                </>
              )}

              {section === 'brakes' && (
                <>
                  {option('Front brake', FRONT_BRAKES, draft.frontBrake, (v) => set('frontBrake', v as FrontBrake), 'brakes')}
                  {option('ABS', ABS_OPTIONS, draft.abs, (v) => set('abs', v as AbsType))}
                  <ToggleRow label="Rear disc brake" on={draft.rearDisc} locked={!game.unlockedTech.includes('disc_brake')} lockedReason="Research Disc Brake" description="+4 braking" onToggle={() => set('rearDisc', !draft.rearDisc)} />
                  <RangeBar label="Safety" value={stats.safety} max={100} format={(v) => `${Math.round(v)}%`} icon={<Shield className="size-3.5" />} className="panel-dark rounded-lg p-3" />
                </>
              )}

              {section === 'wheels' && (
                <>
                  {option('Rims', WHEELS, draft.wheels, (v) => set('wheels', v as WheelType), 'wheels')}
                  {option('Tyres', TIRES, draft.tires, (v) => set('tires', v as TireType), 'tires')}
                  <RangeBar label="Braking" value={stats.braking} max={100} format={(v) => `${Math.round(v)}%`} icon={<Disc3 className="size-3.5" />} className="panel-dark rounded-lg p-3" />
                </>
              )}

              {section === 'body' && (
                <>
                  {option('Bodywork', FAIRINGS, draft.fairing, (v) => set('fairing', v as Fairing), 'fairings')}
                  {option(
                    'Gearbox',
                    GEARBOXES.filter((g) => (isEv ? g.id === 'single' : g.id !== 'single')),
                    draft.gearbox,
                    (v) => set('gearbox', v as Gearbox),
                  )}
                  <OptionCard
                    label="Build quality"
                    value={QUALITY_TIERS[draft.quality - 1].name}
                    index={draft.quality - 1}
                    total={QUALITY_TIERS.length}
                    hint={`Unit cost ×${QUALITY_TIERS[draft.quality - 1].costMult}`}
                    image="/parts/internals/block.webp"
                    onPrev={() => set('quality', draft.quality - 1)}
                    onNext={() => set('quality', draft.quality + 1)}
                  />
                </>
              )}

              {section === 'electronics' && (
                <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                  {ELECTRONICS.map((o, i) => {
                    const ok = available(o)
                    const on = draft.electronics.includes(o.id)
                    return <ToggleRow key={o.id} index={i} label={o.name} description={ok ? o.description : undefined} on={on} locked={!ok} lockedReason={lockReason(o)} price={formatMoney(o.cost)} onToggle={() => set('electronics', on ? draft.electronics.filter((x) => x !== o.id) : [...draft.electronics, o.id])} />
                  })}
                </div>
              )}

              {section === 'paint' && (
                <>
                  <div className="panel-dark flex flex-col gap-2 rounded-lg p-3">
                    <Label>Primary colour · {PAINT_COLORS.find((c) => c.hex === draft.paint)?.name}</Label>
                    <Swatches value={draft.paint} onChange={(v) => set('paint', v)} size="lg" />
                  </div>
                  <div className="panel-dark flex flex-col gap-2 rounded-lg p-3">
                    <Label>Accent · {PAINT_COLORS.find((c) => c.hex === draft.accent)?.name}</Label>
                    <Swatches value={draft.accent} onChange={(v) => set('accent', v)} size="sm" />
                  </div>
                  <div className="panel-dark flex flex-col gap-2 rounded-lg p-3">
                    <Label>Finish</Label>
                    <Segmented
                      options={[
                        { id: 'gloss', label: 'Gloss' },
                        { id: 'matte', label: 'Matte' },
                        { id: 'metallic', label: 'Metallic' },
                      ]}
                      value={draft.finish}
                      onChange={(v) => set('finish', v as Finish)}
                    />
                  </div>
                  <RangeBar label="Attractiveness" value={stats.style} max={100} format={(v) => `${Math.round(v)}%`} icon={<Flame className="size-3.5" />} className="panel-dark rounded-lg p-3" />
                  <GButton
                    variant="light"
                    size="sm"
                    onClick={() => {
                      const pick = PAINT_COLORS[Math.floor(Math.random() * PAINT_COLORS.length)]
                      const acc = PAINT_COLORS[Math.floor(Math.random() * PAINT_COLORS.length)]
                      setDraft((d) => ({ ...d, paint: pick.hex, accent: acc.hex, finish: (['gloss', 'matte', 'metallic'] as Finish[])[Math.floor(Math.random() * 3)] }))
                    }}
                  >
                    Random appearance
                  </GButton>
                </>
              )}

              {section === 'production' && <ProductionPanel stats={stats} suggested={suggested} isTrim={isTrim} base={!!base} locked={lockedPicks} />}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* ---------- bottom: continue ---------- */}
        <footer className="flex flex-col items-center gap-2 lg:col-span-3 lg:row-start-3 lg:flex-row lg:justify-between">
          <div className="hidden text-[12px] text-foreground/70 lg:block">
            {section === 'production'
              ? isTrim
                ? 'Trims reuse the base platform and ship in a fraction of the time.'
                : base
                  ? 'A facelift keeps the nameplate and resets the review clock.'
                  : `Development takes ${stats.devMonths} months and ties up your engineers.`
              : lockedPicks.length
                ? `Research needed before production: ${lockedPicks.join(', ')}`
                : `Step ${sectionIdx + 1} of ${SECTIONS.length}`}
          </div>
          {section === 'production' ? (
            <GButton variant="cta" size="lg" disabled={!canAfford || lockedPicks.length > 0} onClick={commit} className="w-full lg:w-auto lg:min-w-80">
              <Wrench className="size-4" /> Start creation · <CashIcon /> {formatMoney(stats.devCost)}
            </GButton>
          ) : (
            <GButton variant="cta" size="lg" onClick={() => setSection(nextSection)} className="w-full lg:w-auto lg:min-w-72">
              <Check className="size-4" /> Continue
            </GButton>
          )}
          {!canAfford && section === 'production' && <p className="text-xs text-destructive">Not enough cash.</p>}
        </footer>
      </div>
    </Scene>
  )

  function pickEngine(v: string) {
    const en = engines.find((e) => e.id === v)!
    setDraft((d) => ({ ...d, engineId: v, gearbox: en.type === 'electric' ? 'single' : d.gearbox === 'single' ? '5' : d.gearbox, category: en.type === 'electric' && d.category !== 'electric' && d.category !== 'scooter' ? 'electric' : d.category }))
  }
}

/* ------------------------------------------------------------------ */

const DELTA_KEYS = ['topSpeed', 'weight', 'handling', 'comfort', 'braking', 'reliability', 'safety', 'style', 'tech'] as const
type DeltaKey = (typeof DELTA_KEYS)[number]

function useDeltas(stats: BikeStats | null) {
  const prev = useRef(stats)
  const [deltas, setDeltas] = useState<Partial<Record<DeltaKey, number>>>({})
  useEffect(() => {
    if (!stats) return
    const p = prev.current
    prev.current = stats
    if (!p) return
    const next: Partial<Record<DeltaKey, number>> = {}
    for (const k of DELTA_KEYS) {
      const d = Math.round(stats[k] - p[k])
      if (d !== 0) next[k] = d
    }
    if (Object.keys(next).length === 0) return
    setDeltas(next)
    const t = window.setTimeout(() => setDeltas({}), 1800)
    return () => window.clearTimeout(t)
  }, [stats])
  return deltas
}

function EngineExhaustStage({ layout, exhaust, electric }: { layout: string; exhaust: ExhaustType; electric: boolean }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center gap-6">
      <motion.img key={layout} src={electric ? '/parts/internals/block.webp' : `/parts/engines/${layout}.webp`} alt="Engine" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-h-[70%] max-w-[55%] object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]" />
      {!electric && (
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img key={exhaust} src={`/parts/exhausts/${exhaust}.webp`} alt={`${exhaust} exhaust`} initial={{ opacity: 0, x: 40, rotate: 6 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} className="max-h-[45%] max-w-[35%] object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]" />
        </AnimatePresence>
      )}
    </div>
  )
}

/** Plays the engine recording through the selected exhaust's tone so players can hear the difference. */
function ExhaustListen({ engine, exhaust }: { engine: EngineDesign; exhaust: ExhaustType }) {
  const soundOn = useGame((s) => s.settings.sound)
  const [on, setOn] = useState(false)
  const [rev, setRev] = useState(false)
  const voice = EXHAUSTS.find((e) => e.id === exhaust)?.sound
  const kind = engineSoundFor(engine) as EngineSoundKind
  useEffect(() => {
    if (!on) return
    void startEngine({ kind, idleRpm: 1100, exhaust: voice, electric: engine.type === 'electric' })
    return () => stopEngine()
  }, [on, kind, voice, engine.type])
  useEffect(() => {
    if (!on) return
    let raf = 0
    let rpm = 1100
    const loop = () => {
      const want = rev ? engine.stats.peakRpm * 1.1 : 1100
      rpm += (want - rpm) * (rev ? 0.05 : 0.09)
      setEngineRpm(rpm)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [on, rev, engine.stats.peakRpm])
  useEffect(() => () => stopEngine(), [])
  return (
    <div className="panel-dark flex items-center justify-between gap-3 rounded-lg p-3">
      <div className="flex flex-col">
        <span className="text-[12px] text-foreground/75">Sound check</span>
        <span className="text-[13px] font-bold">{on ? (rev ? 'Revving…' : 'Hold to rev') : 'Hear this exhaust'}</span>
      </div>
      <GButton
        variant={on ? 'cta' : 'light'}
        size="sm"
        disabled={!soundOn}
        onClick={() => {
          setOn((v) => !v)
          setRev(false)
        }}
        onPointerDown={() => on && setRev(true)}
        onPointerUp={() => setRev(false)}
        onPointerLeave={() => setRev(false)}
      >
        {on ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        {on ? 'Stop' : 'Listen'}
      </GButton>
    </div>
  )
}

function ProductionPanel({ stats, suggested, isTrim, base, locked }: { stats: BikeStats; suggested: number; isTrim: boolean; base: boolean; locked: string[] }) {
  const margin = Math.round(((suggested - stats.unitCost) / Math.max(1, suggested)) * 100)
  return (
    <>
      <div className="flex items-start gap-3">
        <img src="/art/advisor.webp" alt="Production manager" className="h-24 w-20 shrink-0 object-contain object-bottom drop-shadow-lg" />
        <div className="flex flex-col gap-1 pt-1">
          <span className="text-[15px] font-bold">Mara Voss</span>
          <p className="text-[12px] leading-relaxed text-foreground/85 text-pretty">
            {locked.length
              ? `Boss, we can't tool up for ${locked[0]} until R&D signs it off. Swap the part or research it first.`
              : isTrim
                ? 'A trim shares the base tooling, so the line can start almost immediately.'
                : base
                  ? 'The facelift reuses most of the jigs. Expect a quick turnaround from the engineers.'
                  : `Boss! The prototype needs ${stats.devMonths} months of development. Once it's done, assign it to a production line and I'll handle the batch sizes.`}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Card label="Development cost" value={formatMoney(stats.devCost)} cash />
        <Card label="Development time" value={`${stats.devMonths} mo`} />
        <Card label="Unit cost" value={formatMoney(stats.unitCost)} cash />
        <Card label="Fair price" value={formatMoney(suggested)} sub={`${margin}% margin`} cash good={margin >= 20} />
      </div>
      <div className="panel-dark flex flex-col gap-1.5 rounded-lg p-3">
        <RangeBar label="Overall score" value={stats.overall} max={100} format={(v) => `${Math.round(v)}`} icon={<Sparkles className="size-3.5" />} />
        <RangeBar label="Reliability" value={stats.reliability} max={100} format={(v) => `${Math.round(v)}%`} tone={stats.reliability < 50 ? 'danger' : 'light'} icon={<Wrench className="size-3.5" />} />
      </div>
    </>
  )
}

function Card({ label, value, sub, cash, good }: { label: string; value: string; sub?: string; cash?: boolean; good?: boolean }) {
  return (
    <div className="panel-dark flex flex-col items-center gap-1 rounded-lg px-2 py-3 text-center">
      <span className="text-[11px] leading-tight text-foreground/70">{label}</span>
      <span className="flex items-center gap-1 text-[15px] font-bold tabular-nums">
        {cash && <CashIcon className="h-3 w-4" />} {value}
      </span>
      {sub && <span className={cn('rounded-sm px-1.5 py-0.5 text-[10px] font-bold', good === undefined ? 'bg-white/10' : good ? 'bg-cta text-white' : 'bg-destructive text-white')}>{sub}</span>}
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
        sfx.equip()
        onToggle()
      }}
      className={cn('panel-dark relative flex min-h-14 items-center gap-3 rounded-lg p-3 text-left transition-shadow', on && 'ring-2 ring-cta', locked && 'opacity-60')}
    >
      <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-md', on ? 'bg-cta text-white' : 'bg-black/30')}>{locked ? <Lock className="size-4" /> : on ? <Check className="size-4" /> : <Zap className="size-4 text-foreground/60" />}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[13px] font-semibold">{label}</span>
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
    <div role="radiogroup" className="flex flex-wrap gap-2">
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
            transition={{ delay: i * 0.02, type: 'spring', stiffness: 400, damping: 22 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              sfx.equip()
              onChange(c.hex)
            }}
            className={cn('relative rounded-full shadow-[inset_0_-4px_8px_rgba(0,0,0,0.35),0_4px_10px_rgba(0,0,0,0.35)] transition-shadow', size === 'lg' ? 'size-9' : 'size-7', selected && 'ring-2 ring-cta ring-offset-2 ring-offset-[#0a1630]')}
            style={{ backgroundColor: c.hex }}
          >
            <span className="absolute top-1 left-1.5 h-1/4 w-1/2 rounded-full bg-white/45 blur-[1px]" aria-hidden />
            {selected && <Check className={cn('absolute inset-0 m-auto drop-shadow', size === 'lg' ? 'size-4' : 'size-3', ['#e9ecef', '#f2c230', '#a9b1ba'].includes(c.hex) ? 'text-black/70' : 'text-white')} />}
          </motion.button>
        )
      })}
    </div>
  )
}
