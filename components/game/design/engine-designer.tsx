'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useGame } from '@/lib/game/store'
import { calcEngineStats, cylindersForLayout, displacementCc, dynoCurve, layoutLabel } from '@/lib/game/sim/engine'
import { formatMoney, uid } from '@/lib/game/sim/tick'
import { BATTERY_CHEMS, CAM_TYPES, COOLING, ENGINE_LAYOUTS, ENGINE_MATERIALS, FUEL_SYSTEMS, IGNITIONS, MOTOR_TYPES, TUNES, optionAvailable, type PartOption } from '@/lib/game/data/parts'
import { TECH_MAP } from '@/lib/game/data/tech'
import type { BatteryChem, CamType, Cooling, EngineDesign, EngineLayout, EngineMaterial, EngineTune, FuelSystem, Ignition, MotorType } from '@/lib/game/types'
import { CashIcon, GButton, GSlider, IconRail, PartRow, Pill, Segmented, StatBar, type PartCardData } from '../ui'
import { AnimatedNumber } from '../motion'
import { sfx, startEngine, setEngineRpm, stopEngine } from '@/lib/game/audio'
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Battery, ChevronLeft, ChevronRight, Cog, Gauge, Lock, Ruler, Volume2, VolumeX, Wrench, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

type Draft = Omit<EngineDesign, 'stats' | 'id' | 'createdYear' | 'status' | 'devMonthsLeft'>
type Section = 'layout' | 'dimensions' | 'internals'

const ICE_SECTIONS: { id: Section; label: string; icon: ReactNode }[] = [
  { id: 'layout', label: 'Layout', icon: <Cog className="size-5" /> },
  { id: 'dimensions', label: 'Dimensions', icon: <Ruler className="size-5" /> },
  { id: 'internals', label: 'Internals', icon: <Wrench className="size-5" /> },
]
const EV_SECTIONS: { id: Section; label: string; icon: ReactNode }[] = [
  { id: 'layout', label: 'Motor', icon: <Zap className="size-5" /> },
  { id: 'dimensions', label: 'Power & battery', icon: <Battery className="size-5" /> },
  { id: 'internals', label: 'Chemistry', icon: <Gauge className="size-5" /> },
]

export function EngineDesigner({ onClose }: { onClose: () => void }) {
  const game = useGame((s) => s.game)!
  const addEngine = useGame((s) => s.addEngine)
  const showToast = useGame((s) => s.showToast)
  const soundOn = useGame((s) => s.settings.sound)
  const evUnlocked = game.unlockedTech.includes('ev_drivetrain')

  const [section, setSection] = useState<Section>('layout')
  const [draft, setDraft] = useState<Draft>({
    name: `${game.company.name.split(' ')[0]} ${game.year} Unit`,
    type: 'ice',
    layout: 'single',
    cylinders: 1,
    bore: 72,
    stroke: 62,
    compression: 8.5,
    valves: 2,
    cam: 'ohv',
    cooling: 'air',
    fuel: 'carb',
    ignition: 'points',
    material: 'iron',
    tune: 'balanced',
    motorKw: 30,
    batteryKwh: 8,
    chemistry: 'liion1',
    motorType: 'hub',
  })
  const [listening, setListening] = useState(false)

  const ctx = useMemo(() => ({ unlockedTech: game.unlockedTech, philosophy: game.company.philosophy, engineers: game.staff.engineers, engineerSkill: game.staff.engineerSkill }), [game.unlockedTech, game.company.philosophy, game.staff.engineers, game.staff.engineerSkill])
  const stats = useMemo(() => calcEngineStats({ ...draft, id: 'draft', createdYear: game.year, status: 'developing', devMonthsLeft: 0 }, ctx), [draft, ctx, game.year])
  const preview: EngineDesign = useMemo(() => ({ ...draft, id: 'draft', createdYear: game.year, status: 'developing', devMonthsLeft: 0, stats }), [draft, game.year, stats])
  const curve = useMemo(() => dynoCurve(preview), [preview])
  const isEv = draft.type === 'electric'

  useEffect(() => {
    if (!listening) return
    const idleRpm = isEv ? 1500 : 1100
    startEngine({ rpm: idleRpm, cylinders: draft.cylinders, electric: isEv })
    let t = 0
    const id = window.setInterval(() => {
      t += 0.05
      const rpm = idleRpm + (Math.sin(t) * 0.5 + 0.5) * (stats.peakRpm - idleRpm)
      setEngineRpm(rpm, draft.cylinders, isEv)
    }, 50)
    return () => {
      window.clearInterval(id)
      stopEngine()
    }
  }, [listening, draft.cylinders, isEv, stats.peakRpm])

  useEffect(() => () => stopEngine(), [])

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))
  const available = (o: PartOption) => optionAvailable(o, game.unlockedTech, game.year)
  const lockReason = (o: PartOption) => (o.tech ? `Research ${TECH_MAP[o.tech]?.name ?? o.tech}` : o.year ? `From ${o.year}` : 'Locked')
  const cards = <T extends string>(list: PartOption<T>[], image?: (id: T) => string | undefined): PartCardData<T>[] =>
    list.map((o) => {
      const ok = available(o)
      return { id: o.id, name: o.name, image: image?.(o.id), price: o.cost > 0 ? `${formatMoney(o.cost)}/u` : undefined, meta: o.description, locked: !ok, lockedReason: ok ? undefined : lockReason(o) }
    })

  const commit = () => {
    const engine: EngineDesign = { ...draft, id: uid(), createdYear: game.year, status: 'developing', devMonthsLeft: stats.devMonths, stats }
    const err = addEngine(engine)
    if (err) {
      sfx.error()
      showToast(err)
      return
    }
    sfx.confirm()
    showToast(`${engine.name} in development — ${stats.devMonths} months`)
    onClose()
  }

  const cylinderChoices = cylindersForLayout(draft.layout)
  const displacement = Math.round(displacementCc(draft.bore, draft.stroke, draft.cylinders))
  const boreStroke = draft.bore / draft.stroke
  const canAfford = game.cash >= stats.devCost
  const sections = isEv ? EV_SECTIONS : ICE_SECTIONS
  const heroImage = isEv ? undefined : `/parts/engines/${draft.layout}.webp`
  const swapKey = `${draft.type}:${draft.layout}:${draft.cylinders}:${draft.cooling}`

  return (
    <div className="-m-4 flex min-h-full flex-col gap-3 p-3 sm:-m-5 sm:p-4 lg:h-[calc(100%+2.5rem)] lg:min-h-0">
      <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
        <IconRail items={sections} value={section} onChange={setSection} label="Engine sections" />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <EngineStage
            image={heroImage}
            swapKey={swapKey}
            running={listening}
            className="h-64 shrink-0 sm:h-72 lg:min-h-0 lg:flex-1"
            overlayTop={
              <>
                <span className="text-[11px] uppercase tracking-widest text-foreground/60">New motor</span>
                <input value={draft.name} onChange={(e) => set('name', e.target.value.slice(0, 28))} aria-label="Engine name" className="font-display w-full max-w-[16rem] bg-transparent text-2xl uppercase tracking-wide outline-none focus:text-accent sm:max-w-xs sm:text-3xl" />
              </>
            }
            overlayBottom={
              <>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Pill tone="primary">{isEv ? `${draft.motorKw} kW motor` : layoutLabel(draft.layout, draft.cylinders)}</Pill>
                  <Pill>{isEv ? `${draft.batteryKwh} kWh pack` : `${stats.displacement} cc`}</Pill>
                  <Pill tone="ev">&ldquo;{stats.character}&rdquo;</Pill>
                </div>
                <GButton size="sm" variant={listening ? 'primary' : 'secondary'} disabled={!soundOn} onClick={() => setListening((v) => !v)}>
                  {listening ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                  {listening ? 'Stop' : 'Listen'}
                </GButton>
              </>
            }
          />

          <section aria-label={sections.find((s) => s.id === section)?.label} className="glass flex flex-col gap-3 rounded-3xl p-3 sm:p-4 lg:max-h-[50%] lg:shrink-0 lg:overflow-y-auto lg:scrollbar-none">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl uppercase tracking-wide">{sections.find((s) => s.id === section)?.label}</h2>
              <Segmented
                options={[
                  { id: 'ice', label: 'Combustion' },
                  { id: 'electric', label: evUnlocked ? 'Electric' : 'Electric · R&D', disabled: !evUnlocked },
                ]}
                value={draft.type}
                onChange={(v) => {
                  set('type', v)
                  setSection('layout')
                }}
              />
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={`${draft.type}-${section}`} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="flex flex-col gap-3">
                {!isEv && section === 'layout' && (
                  <>
                    <PartRow
                      label="Engine layout"
                      parts={cards(ENGINE_LAYOUTS, (id) => `/parts/engines/${id}.webp`)}
                      value={draft.layout}
                      onChange={(v) => {
                        const cyls = cylindersForLayout(v as EngineLayout)
                        const fallback = v === 'inline' ? 4 : v === 'v' ? 2 : cyls[0]
                        setDraft((d) => ({ ...d, layout: v as EngineLayout, cylinders: cyls.includes(d.cylinders) && !(v === 'v' && d.cylinders === 4) ? d.cylinders : fallback }))
                      }}
                    />
                    {cylinderChoices.length > 1 && (
                      <div className="flex flex-col gap-1.5">
                        <Label>Cylinders</Label>
                        <Segmented
                          options={cylinderChoices.map((c) => {
                            const need = draft.layout === 'inline' ? (c === 3 ? 'inline_triple' : c === 6 ? 'inline_six' : null) : draft.layout === 'v' && c === 4 ? 'v_four' : null
                            const locked = !!need && !game.unlockedTech.includes(need)
                            return { id: String(c), label: `${c} cyl${locked ? ' · R&D' : ''}`, disabled: locked }
                          })}
                          value={String(draft.cylinders)}
                          onChange={(v) => set('cylinders', Number(v))}
                        />
                      </div>
                    )}
                  </>
                )}

                {!isEv && section === 'dimensions' && (
                  <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_14rem]">
                    <div className="flex flex-col gap-2">
                      <GSlider label="Bore" value={draft.bore} min={40} max={110} onChange={(v) => set('bore', v)} format={(v) => `${v} mm`} />
                      <GSlider label="Stroke" value={draft.stroke} min={35} max={110} onChange={(v) => set('stroke', v)} format={(v) => `${v} mm`} />
                      <GSlider label="Compression ratio" value={draft.compression} min={7} max={14} step={0.1} onChange={(v) => set('compression', v)} format={(v) => `${v.toFixed(1)}:1`} />
                    </div>
                    <div className="glass-inset flex flex-col items-center justify-center gap-2 rounded-2xl p-3 text-center">
                      <img src="/parts/internals/piston.webp" alt="" className="h-20 object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)]" />
                      <span className="font-display text-3xl leading-none tabular-nums">
                        <AnimatedNumber value={displacement} /> <span className="text-base text-foreground/70">cc</span>
                      </span>
                      <span className="text-[11px] text-foreground/70">
                        {boreStroke.toFixed(2)} bore/stroke · {boreStroke > 1.05 ? 'oversquare, revvy' : boreStroke < 0.95 ? 'undersquare, torquey' : 'square'}
                      </span>
                      <Segmented
                        options={[
                          { id: '2', label: '2 valves' },
                          { id: '4', label: '4 valves', disabled: !game.unlockedTech.includes('four_valve') },
                        ]}
                        value={String(draft.valves)}
                        onChange={(v) => set('valves', Number(v) as 2 | 4)}
                      />
                    </div>
                  </div>
                )}

                {!isEv && section === 'internals' && (
                  <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    <PartStepper label="Valvetrain" image="/parts/internals/cam.webp" options={CAM_TYPES} value={draft.cam} available={available} lockReason={lockReason} onChange={(v) => set('cam', v as CamType)} />
                    <PartStepper label="Cooling" image="/parts/internals/radiator.webp" options={COOLING} value={draft.cooling} available={available} lockReason={lockReason} onChange={(v) => set('cooling', v as Cooling)} />
                    <PartStepper label="Fuel system" image="/parts/internals/carb.webp" options={FUEL_SYSTEMS} value={draft.fuel} available={available} lockReason={lockReason} onChange={(v) => set('fuel', v as FuelSystem)} />
                    <PartStepper label="Ignition" image="/parts/internals/crank.webp" options={IGNITIONS} value={draft.ignition} available={available} lockReason={lockReason} onChange={(v) => set('ignition', v as Ignition)} />
                    <PartStepper label="Block material" image="/parts/internals/block.webp" options={ENGINE_MATERIALS} value={draft.material} available={available} lockReason={lockReason} onChange={(v) => set('material', v as EngineMaterial)} />
                    <PartStepper label="Tune" image="/parts/internals/piston.webp" options={TUNES} value={draft.tune} available={available} lockReason={lockReason} onChange={(v) => set('tune', v as EngineTune)} />
                  </div>
                )}

                {isEv && section === 'layout' && <PartRow label="Motor type" parts={cards(MOTOR_TYPES)} value={draft.motorType} onChange={(v) => set('motorType', v as MotorType)} />}

                {isEv && section === 'dimensions' && (
                  <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_14rem]">
                    <div className="flex flex-col gap-2">
                      <GSlider label="Motor power" value={draft.motorKw} min={5} max={200} step={5} onChange={(v) => set('motorKw', v)} format={(v) => `${v} kW`} icon={<Zap className="size-4" />} />
                      <GSlider label="Battery capacity" value={draft.batteryKwh} min={2} max={30} step={0.5} onChange={(v) => set('batteryKwh', v)} format={(v) => `${v} kWh`} icon={<Battery className="size-4" />} />
                    </div>
                    <div className="glass-inset flex flex-col items-center justify-center gap-1 rounded-2xl p-3 text-center">
                      <span className="text-[11px] uppercase tracking-widest text-foreground/60">Estimated range</span>
                      <span className="font-display text-3xl leading-none tabular-nums">
                        <AnimatedNumber value={Math.round((draft.batteryKwh * 1000) / stats.economy)} /> <span className="text-base text-foreground/70">km</span>
                      </span>
                      <span className="text-[11px] text-foreground/70">{stats.economy} Wh/km</span>
                    </div>
                  </div>
                )}

                {isEv && section === 'internals' && <PartRow label="Battery chemistry" parts={cards(BATTERY_CHEMS)} value={draft.chemistry} onChange={(v) => set('chemistry', v as BatteryChem)} />}
              </motion.div>
            </AnimatePresence>
          </section>
        </div>

        <aside aria-label="Engine specifications" className="glass flex flex-col gap-3 rounded-3xl p-4 lg:w-80 lg:shrink-0 lg:overflow-y-auto lg:scrollbar-none">
          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-[11px] uppercase tracking-widest text-foreground/60">Power</span>
              <span className="font-display text-5xl leading-none tabular-nums">
                <AnimatedNumber value={stats.hp} /> <span className="text-xl text-foreground/70">hp</span>
              </span>
            </div>
            <div className="flex flex-col items-end text-right">
              <span className="text-lg leading-none font-semibold tabular-nums">
                <AnimatedNumber value={stats.torque} /> <span className="text-xs text-foreground/60">Nm</span>
              </span>
              <span className="text-[11px] text-foreground/60">@ {stats.peakRpm.toLocaleString()} rpm</span>
            </div>
          </div>

          <div className="glass-inset h-28 rounded-2xl p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={curve} margin={{ top: 4, right: 4, left: -30, bottom: -6 }}>
                <defs>
                  <linearGradient id="hpg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="rpm" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.6)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                <YAxis tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.6)' }} axisLine={false} tickLine={false} />
                <Area type="monotone" dataKey="hp" stroke="#ffffff" fill="url(#hpg)" strokeWidth={2} isAnimationActive={false} />
                <Area type="monotone" dataKey="torque" stroke="var(--accent)" fill="transparent" strokeWidth={2} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-inset flex flex-col gap-1.5 rounded-2xl p-3">
            <StatBar label="Reliability" value={stats.reliability} compact hint="High compression and extreme power per litre hurt reliability. Simple parts and more engineers help." />
            <StatBar label="Smoothness" value={stats.smoothness} tone="ev" compact />
            <StatBar label="Economy" value={isEv ? 100 - Math.min(90, stats.economy) : Math.min(100, stats.economy * 1.6)} suffix={isEv ? ` ${stats.economy} Wh/km` : ` ${stats.economy} km/l`} tone="muted" compact />
            <StatBar label="Emissions" value={stats.emissions} tone={stats.emissions > 60 ? 'danger' : 'warning'} compact hint="Regulations tighten over time. High emissions block sales in strict regions later in the game." />
          </div>

          <dl className="glass-inset flex flex-col gap-1.5 rounded-2xl p-3 text-[13px]">
            <Row label="Weight" value={<><AnimatedNumber value={stats.weight} /> kg</>} />
            <Row label="Unit cost" value={<AnimatedNumber value={stats.unitCost} format={formatMoney} />} cash />
            <Row label="Development" value={<AnimatedNumber value={stats.devCost} format={formatMoney} />} sub={`${stats.devMonths} mo`} cash />
          </dl>
        </aside>
      </div>

      <footer className="flex shrink-0 flex-col items-center gap-1 sm:flex-row sm:justify-between">
        <p className="text-xs text-foreground/70">A motor takes {stats.devMonths} months to develop and can power any number of bikes afterwards.</p>
        <GButton size="lg" disabled={!canAfford} onClick={commit} className="w-full sm:w-auto sm:min-w-72">
          Develop · <CashIcon /> {formatMoney(stats.devCost)}
        </GButton>
        {!canAfford && <p className="text-xs text-destructive sm:order-first">Not enough cash.</p>}
      </footer>
    </div>
  )
}

function EngineStage({ image, swapKey, running, overlayTop, overlayBottom, className }: { image?: string; swapKey: string; running: boolean; overlayTop: ReactNode; overlayBottom: ReactNode; className?: string }) {
  const [bounce, setBounce] = useState(0)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setBounce((b) => b + 1)
  }, [swapKey])
  return (
    <div className={cn('dashed-stage glass-inset relative flex flex-col overflow-hidden rounded-3xl', className)}>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col gap-1 p-3">
        <div className="pointer-events-auto flex flex-col gap-1">{overlayTop}</div>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-6 pt-14 pb-14">
        <span aria-hidden className="absolute bottom-[14%] left-1/2 h-[8%] w-[46%] -translate-x-1/2 rounded-[100%] bg-black/45 blur-md" />
        {image ? (
          <motion.img
            key={bounce}
            src={image}
            alt="Engine render"
            draggable={false}
            initial={bounce === 0 ? false : { y: -24, scale: 0.95, opacity: 0.6 }}
            animate={running ? { y: [0, -1.5, 0, 1.5, 0], x: [0, 1, 0, -1, 0], scale: 1, opacity: 1 } : { y: 0, x: 0, scale: 1, opacity: 1 }}
            transition={running ? { duration: 0.12, repeat: Infinity, ease: 'linear' } : { type: 'spring', stiffness: 420, damping: 18 }}
            className="relative max-h-full max-w-full object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.5)]"
          />
        ) : (
          <motion.div key={bounce} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass flex size-40 items-center justify-center rounded-full sm:size-52">
            <Zap className={cn('size-20 text-accent', running && 'animate-pulse')} />
          </motion.div>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 p-3">{overlayBottom}</div>
    </div>
  )
}

function PartStepper<T extends string>({ label, image, options, value, onChange, available, lockReason }: { label: string; image: string; options: PartOption<T>[]; value: T; onChange: (v: T) => void; available: (o: PartOption) => boolean; lockReason: (o: PartOption) => string }) {
  const idx = Math.max(0, options.findIndex((o) => o.id === value))
  const current = options[idx]
  const prevIdx = [...options.keys()].reverse().find((i) => i < idx && available(options[i]))
  const nextIdx = [...options.keys()].find((i) => i > idx && available(options[i]))
  const nextLocked = nextIdx === undefined && idx < options.length - 1 ? options[idx + 1] : null

  const Btn = ({ dir, target }: { dir: 'prev' | 'next'; target: number | undefined }) => (
    <motion.button
      type="button"
      aria-label={`${dir === 'prev' ? 'Previous' : 'Next'} ${label}`}
      disabled={target === undefined}
      whileTap={{ scale: 0.9 }}
      onClick={() => {
        if (target === undefined) return
        sfx.tap()
        onChange(options[target].id)
      }}
      className="glass flex size-9 shrink-0 items-center justify-center rounded-lg disabled:opacity-30"
    >
      {dir === 'prev' ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
    </motion.button>
  )

  return (
    <div className="glass flex items-center gap-3 rounded-2xl p-2.5">
      <motion.img key={current.id} src={image} alt="" initial={{ rotate: -8, scale: 0.9 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }} className="size-14 shrink-0 object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-[11px] uppercase tracking-wider text-foreground/60">{label}</span>
        <div className="flex items-center gap-1.5">
          <Btn dir="prev" target={prevIdx} />
          <div className="relative flex h-9 min-w-0 flex-1 flex-col justify-center overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={current.id} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.16 }} className="flex flex-col">
                <span className="truncate text-[14px] font-semibold">{current.name}</span>
                <span className="truncate text-[10px] text-foreground/60">{current.cost > 0 ? `+${formatMoney(current.cost)}/unit · ` : ''}{current.description}</span>
              </motion.div>
            </AnimatePresence>
          </div>
          <Btn dir="next" target={nextIdx} />
        </div>
        {nextLocked && (
          <span className="flex items-center gap-1 text-[10px] text-gold">
            <Lock className="size-3" /> {nextLocked.name}: {lockReason(nextLocked)}
          </span>
        )}
      </div>
    </div>
  )
}

function Label({ children }: { children: ReactNode }) {
  return <span className="text-[11px] uppercase tracking-widest text-foreground/60">{children}</span>
}

function Row({ label, value, sub, cash }: { label: string; value: ReactNode; sub?: string; cash?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-foreground/70">{label}</dt>
      <dd className="flex items-center gap-2 tabular-nums">
        {sub && <span className="text-[11px] text-foreground/60">{sub}</span>}
        <span className="flex items-center gap-1.5 font-semibold">
          {cash && <CashIcon className="size-3.5" />} {value}
        </span>
      </dd>
    </div>
  )
}
