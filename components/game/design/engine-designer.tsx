'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useGame } from '@/lib/game/store'
import { calcEngineStats, cylindersForLayout, displacementCc, dynoCurve, engineSoundFor, layoutLabel } from '@/lib/game/sim/engine'
import { formatMoney, uid } from '@/lib/game/sim/tick'
import { BATTERY_CHEMS, CAM_TYPES, COOLING, ENGINE_LAYOUTS, ENGINE_MATERIALS, FUEL_SYSTEMS, IGNITIONS, MOTOR_TYPES, TUNES, optionAvailable, type PartOption } from '@/lib/game/data/parts'
import { TECH_MAP } from '@/lib/game/data/tech'
import type { BatteryChem, CamType, Cooling, EngineDesign, EngineLayout, EngineMaterial, EngineStats, EngineTune, FuelSystem, Ignition, MotorType } from '@/lib/game/types'
import { CashIcon, GButton, GSlider, Segmented } from '../ui'
import { AnimatedNumber } from '../motion'
import { CostPrice, OptionCard, RangeBar, Scene, SpecRows, StepTabs } from './scene'
import { preloadEngine, setEngineRpm, sfx, startEngine, stopEngine, type EngineSoundKind } from '@/lib/game/audio'
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Battery, Check, Cog, Droplets, Fuel, Gauge, Hammer, Power, Ruler, Settings2, Weight, Wind, Wrench, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

type Draft = Omit<EngineDesign, 'stats' | 'id' | 'createdYear' | 'status' | 'devMonthsLeft'>
type Section = 'layout' | 'dimensions' | 'internals' | 'finish'
const SECTIONS: Section[] = ['layout', 'dimensions', 'internals', 'finish']

const ICE_LABELS: Record<Section, string> = { layout: 'Engine', dimensions: 'Pistons', internals: 'Fuel system', finish: 'Finish' }
const EV_LABELS: Record<Section, string> = { layout: 'Motor', dimensions: 'Power & battery', internals: 'Chemistry', finish: 'Finish' }

export function EngineDesigner({ onClose }: { onClose: () => void }) {
  const game = useGame((s) => s.game)!
  const addEngine = useGame((s) => s.addEngine)
  const showToast = useGame((s) => s.showToast)
  const soundOn = useGame((s) => s.settings.sound)
  const evUnlocked = game.unlockedTech.includes('ev_drivetrain')

  const [section, setSectionRaw] = useState<Section>('layout')
  const [reached, setReached] = useState(0)
  const setSection = (s: Section) => {
    setSectionRaw(s)
    setReached((r) => Math.max(r, SECTIONS.indexOf(s)))
  }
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

  const ctx = useMemo(() => ({ unlockedTech: game.unlockedTech, philosophy: game.company.philosophy, engineers: game.staff.engineers, engineerSkill: game.staff.engineerSkill }), [game.unlockedTech, game.company.philosophy, game.staff.engineers, game.staff.engineerSkill])
  const stats = useMemo(() => calcEngineStats({ ...draft, id: 'draft', createdYear: game.year, status: 'developing', devMonthsLeft: 0 }, ctx), [draft, ctx, game.year])
  const preview: EngineDesign = useMemo(() => ({ ...draft, id: 'draft', createdYear: game.year, status: 'developing', devMonthsLeft: 0, stats }), [draft, game.year, stats])
  const curve = useMemo(() => dynoCurve(preview), [preview])
  const isEv = draft.type === 'electric'
  const soundKind = engineSoundFor(preview) as EngineSoundKind
  const deltas = useDeltas(stats)

  useEffect(() => {
    if (section === 'finish') preloadEngine(soundKind)
  }, [section, soundKind])
  useEffect(() => () => stopEngine(), [])

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))
  const available = (o: PartOption) => optionAvailable(o, game.unlockedTech, game.year)
  const lockReason = (o: PartOption) => (o.tech ? `Research ${TECH_MAP[o.tech]?.name ?? o.tech}` : o.year ? `From ${o.year}` : 'Locked')

  const option = <T extends string>(label: string, list: PartOption<T>[], value: T, onChange: (v: T) => void, image?: string | ((id: T) => string)) => {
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
        image={typeof image === 'function' ? image(cur.id) : image}
        locked={locked}
        lockedReason={locked ? lockReason(cur) : undefined}
        price={cur.cost > 0 ? `${formatMoney(cur.cost)}/u` : undefined}
        hint={cur.description}
        onPrev={() => onChange(list[idx - 1].id)}
        onNext={() => onChange(list[idx + 1].id)}
      />
    )
  }

  const lockedPicks = useMemo(() => {
    const picks: string[] = []
    const check = (list: PartOption[], v: string) => {
      const o = list.find((x) => x.id === v)
      if (o && !available(o)) picks.push(o.name)
    }
    if (isEv) {
      check(MOTOR_TYPES, draft.motorType)
      check(BATTERY_CHEMS, draft.chemistry)
    } else {
      check(ENGINE_LAYOUTS, draft.layout)
      check(CAM_TYPES, draft.cam)
      check(COOLING, draft.cooling)
      check(FUEL_SYSTEMS, draft.fuel)
      check(IGNITIONS, draft.ignition)
      check(ENGINE_MATERIALS, draft.material)
      check(TUNES, draft.tune)
      const need = draft.layout === 'inline' ? (draft.cylinders === 3 ? 'inline_triple' : draft.cylinders === 6 ? 'inline_six' : null) : draft.layout === 'v' && draft.cylinders === 4 ? 'v_four' : null
      if (need && !game.unlockedTech.includes(need)) picks.push(TECH_MAP[need].name)
    }
    return picks
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, game.unlockedTech, game.year])

  const commit = () => {
    if (lockedPicks.length) {
      sfx.error()
      showToast(`Research needed: ${lockedPicks[0]}`)
      return
    }
    const engine: EngineDesign = { ...draft, id: uid(), createdYear: game.year, status: 'developing', devMonthsLeft: stats.devMonths, stats }
    const err = addEngine(engine)
    if (err) {
      sfx.error()
      showToast(err)
      return
    }
    stopEngine()
    sfx.confirm()
    showToast(`${engine.name} in development — ${stats.devMonths} months`)
    onClose()
  }

  const cylinderChoices = cylindersForLayout(draft.layout)
  const displacement = Math.round(displacementCc(draft.bore, draft.stroke, draft.cylinders))
  const boreStroke = draft.bore / draft.stroke
  const canAfford = game.cash >= stats.devCost
  const labels = isEv ? EV_LABELS : ICE_LABELS
  const heroImage = isEv ? '/parts/internals/block.webp' : `/parts/engines/${draft.layout}.webp`
  const sectionIdx = SECTIONS.indexOf(section)
  const idleRpm = isEv ? 0 : 1100

  const specRows = [
    { icon: <Zap className="size-4" />, label: 'Power', value: <AnimatedNumber value={stats.hp} />, unit: 'hp', delta: deltas.hp },
    { icon: <Cog className="size-4" />, label: 'Torque', value: <AnimatedNumber value={stats.torque} />, unit: `Nm @${stats.peakRpm}`, delta: deltas.torque },
    { icon: <Ruler className="size-4" />, label: isEv ? 'Motor' : 'Engine volume', value: isEv ? draft.motorKw : (stats.displacement / 1000).toFixed(1), unit: isEv ? 'kW' : 'L' },
    { icon: <Droplets className="size-4" />, label: 'Efficiency', value: <AnimatedNumber value={stats.economy} />, unit: isEv ? 'Wh/km' : 'km/l', delta: deltas.economy, invert: isEv },
    { icon: <Wrench className="size-4" />, label: 'Reliability', value: <AnimatedNumber value={stats.reliability} />, unit: '%', delta: deltas.reliability },
    { icon: <Wind className="size-4" />, label: 'Emissions', value: <AnimatedNumber value={stats.emissions} />, unit: 'g/km', delta: deltas.emissions, invert: true },
    { icon: <Hammer className="size-4" />, label: 'Repair cost', value: <AnimatedNumber value={Math.round(stats.unitCost * 0.12)} format={formatMoney} />, delta: deltas.unitCost, invert: true },
    { icon: <Weight className="size-4" />, label: 'Weight', value: <AnimatedNumber value={stats.weight} />, unit: 'kg', delta: deltas.weight, invert: true },
    { icon: <Gauge className="size-4" />, label: 'Max RPM', value: <AnimatedNumber value={isEv ? 12000 : Math.round(stats.peakRpm * 1.15)} />, unit: 'rpm' },
    { icon: <Settings2 className="size-4" />, label: 'Smoothness', value: <AnimatedNumber value={stats.smoothness} />, unit: '%', delta: deltas.smoothness },
  ]

  return (
    <Scene kind="blueprint" dim={0.1} className="-m-4 flex min-h-full flex-col sm:-m-5 lg:h-[calc(100%+2.5rem)] lg:min-h-0">
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 sm:p-4 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)_19rem] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:gap-x-4 lg:gap-y-2">
        <div className="flex flex-col leading-tight lg:col-start-1 lg:row-start-1">
          <span className="text-[11px] uppercase tracking-widest text-foreground/60">New motor project</span>
          <input value={draft.name} onChange={(e) => set('name', e.target.value.slice(0, 28))} aria-label="Engine name" className="font-heading w-full max-w-[16rem] bg-transparent text-xl font-bold uppercase tracking-wide outline-none focus:text-cta" />
        </div>
        <div className="flex flex-col items-center gap-2 lg:col-start-2 lg:row-start-1">
          <StepTabs steps={SECTIONS.map((s) => ({ id: s, label: labels[s] }))} value={section} reached={reached} onChange={setSection} />
          <CostPrice value={formatMoney(stats.unitCost)} />
        </div>
        <div className="flex items-start justify-end lg:col-start-3 lg:row-start-1">
          <Segmented
            options={[
              { id: 'ice', label: 'Combustion' },
              { id: 'electric', label: evUnlocked ? 'Electric' : 'Electric · R&D', disabled: !evUnlocked },
            ]}
            value={draft.type}
            onChange={(v) => {
              stopEngine()
              set('type', v)
              setSection('layout')
            }}
          />
        </div>

        <aside className="hidden lg:col-start-1 lg:row-start-2 lg:flex lg:min-h-0 lg:flex-col lg:overflow-y-auto lg:scrollbar-none" aria-label="Engine specifications">
          <SpecRows rows={specRows} />
        </aside>

        {/* centre stage */}
        <div className="relative flex min-h-56 flex-1 flex-col items-center justify-center lg:col-start-2 lg:row-start-2 lg:min-h-0">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.img
              key={heroImage + draft.cylinders}
              src={heroImage}
              alt={isEv ? 'Electric motor' : `${layoutLabel(draft.layout, draft.cylinders)} engine`}
              draggable={false}
              initial={{ opacity: 0, y: -24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="max-h-[72%] max-w-[82%] object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.6)]"
            />
          </AnimatePresence>
          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
            <RangeBar label={isEv ? 'Battery capacity' : 'Body capacity'} value={isEv ? draft.batteryKwh : displacement / 1000} min={isEv ? 2 : 0.05} max={isEv ? 30 : 2.5} format={(v) => (isEv ? `${v.toFixed(1)} kWh` : `${v.toFixed(1)} L`)} icon={<Gauge className="size-3.5" />} className="w-[min(80%,24rem)]" />
          </div>
          <div className="mt-1 flex gap-1.5 self-stretch overflow-x-auto scrollbar-none lg:hidden">
            {[
              ['hp', stats.hp],
              ['Nm', stats.torque],
              ['Reliab.', `${stats.reliability}%`],
              ['kg', stats.weight],
              [isEv ? 'Wh/km' : 'km/l', stats.economy],
            ].map(([l, v]) => (
              <span key={String(l)} className="panel-dark flex shrink-0 items-baseline gap-1 rounded-md px-2 py-1 text-[11px]">
                <span className="text-foreground/65">{l}</span>
                <span className="font-bold tabular-nums">{v}</span>
              </span>
            ))}
          </div>
        </div>

        {/* right column */}
        <section aria-label={labels[section]} className="flex min-h-0 flex-col gap-2 lg:col-start-3 lg:row-start-2 lg:overflow-y-auto lg:scrollbar-none">
          {section !== 'finish' && <div className="light-fill flex h-10 items-center justify-center rounded-md text-[13px] font-bold uppercase tracking-widest text-[#0b2d7a]">{labels[section]}</div>}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={`${draft.type}-${section}`} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="flex flex-col gap-2">
              {!isEv && section === 'layout' && (
                <>
                  {option('Engine layout', ENGINE_LAYOUTS, draft.layout, (v) => {
                    const cyls = cylindersForLayout(v as EngineLayout)
                    const fallback = v === 'inline' ? 4 : v === 'v' ? 2 : cyls[0]
                    setDraft((d) => ({ ...d, layout: v as EngineLayout, cylinders: cyls.includes(d.cylinders) && !(v === 'v' && d.cylinders === 4) ? d.cylinders : fallback }))
                  }, (id) => `/parts/engines/${id}.webp`)}
                  {cylinderChoices.length > 1 && (
                    <div className="panel-dark flex flex-col gap-2 rounded-lg p-3">
                      <span className="text-[12px] text-foreground/75">Cylinders</span>
                      <Segmented
                        options={cylinderChoices.map((c) => {
                          const need = draft.layout === 'inline' ? (c === 3 ? 'inline_triple' : c === 6 ? 'inline_six' : null) : draft.layout === 'v' && c === 4 ? 'v_four' : null
                          const locked = !!need && !game.unlockedTech.includes(need)
                          return { id: String(c), label: `${c}${locked ? ' · R&D' : ''}`, disabled: locked }
                        })}
                        value={String(draft.cylinders)}
                        onChange={(v) => set('cylinders', Number(v))}
                      />
                    </div>
                  )}
                  <p className="panel-dark rounded-lg p-3 text-[12px] leading-relaxed text-foreground/80">{ENGINE_LAYOUTS.find((l) => l.id === draft.layout)?.description}</p>
                </>
              )}

              {!isEv && section === 'dimensions' && (
                <>
                  <GSlider label="Bore" value={draft.bore} min={40} max={110} onChange={(v) => set('bore', v)} format={(v) => `${v} mm`} />
                  <GSlider label="Stroke" value={draft.stroke} min={35} max={110} onChange={(v) => set('stroke', v)} format={(v) => `${v} mm`} />
                  <GSlider label="Compression ratio" value={draft.compression} min={7} max={14} step={0.1} onChange={(v) => set('compression', v)} format={(v) => `${v.toFixed(1)}:1`} />
                  <div className="panel-dark flex items-center gap-3 rounded-lg p-3">
                    <img src="/parts/internals/piston.webp" alt="" className="h-16 object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)]" />
                    <div className="flex flex-1 flex-col gap-1">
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
                </>
              )}

              {!isEv && section === 'internals' && (
                <>
                  {option('Fuel system', FUEL_SYSTEMS, draft.fuel, (v) => set('fuel', v as FuelSystem), '/parts/internals/carb.webp')}
                  {option('Valvetrain', CAM_TYPES, draft.cam, (v) => set('cam', v as CamType), '/parts/internals/cam.webp')}
                  {option('Cooling', COOLING, draft.cooling, (v) => set('cooling', v as Cooling), '/parts/internals/radiator.webp')}
                  {option('Ignition', IGNITIONS, draft.ignition, (v) => set('ignition', v as Ignition), '/parts/internals/crank.webp')}
                  {option('Block material', ENGINE_MATERIALS, draft.material, (v) => set('material', v as EngineMaterial), '/parts/internals/block.webp')}
                  {option('Tune', TUNES, draft.tune, (v) => set('tune', v as EngineTune), '/parts/internals/piston.webp')}
                </>
              )}

              {isEv && section === 'layout' && option('Motor type', MOTOR_TYPES, draft.motorType, (v) => set('motorType', v as MotorType))}
              {isEv && section === 'dimensions' && (
                <>
                  <GSlider label="Motor power" value={draft.motorKw} min={5} max={200} step={5} onChange={(v) => set('motorKw', v)} format={(v) => `${v} kW`} icon={<Zap className="size-4" />} />
                  <GSlider label="Battery capacity" value={draft.batteryKwh} min={2} max={30} step={0.5} onChange={(v) => set('batteryKwh', v)} format={(v) => `${v} kWh`} icon={<Battery className="size-4" />} />
                  <div className="panel-dark flex flex-col items-center gap-1 rounded-lg p-3 text-center">
                    <span className="text-[11px] uppercase tracking-widest text-foreground/60">Estimated range</span>
                    <span className="font-display text-3xl leading-none tabular-nums">
                      <AnimatedNumber value={Math.round((draft.batteryKwh * 1000) / stats.economy)} /> <span className="text-base text-foreground/70">km</span>
                    </span>
                  </div>
                </>
              )}
              {isEv && section === 'internals' && option('Battery chemistry', BATTERY_CHEMS, draft.chemistry, (v) => set('chemistry', v as BatteryChem))}

              {section === 'finish' && (
                <FinishPanel stats={stats} idleRpm={idleRpm} electric={isEv} soundKind={soundKind} soundOn={soundOn} curve={curve} />
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        <footer className="flex flex-col items-center gap-2 lg:col-span-3 lg:row-start-3 lg:flex-row lg:justify-between">
          <div className="hidden text-[12px] text-foreground/70 lg:block">
            {lockedPicks.length ? `Research needed: ${lockedPicks.join(', ')}` : `A motor takes ${stats.devMonths} months to develop and can power any number of bikes afterwards.`}
          </div>
          {section === 'finish' ? (
            <GButton variant="cta" size="lg" disabled={!canAfford || lockedPicks.length > 0} onClick={commit} className="w-full lg:w-auto lg:min-w-80">
              <Cog className="size-4" /> Start creation · <CashIcon /> {formatMoney(stats.devCost)}
            </GButton>
          ) : (
            <GButton variant="cta" size="lg" onClick={() => setSection(SECTIONS[sectionIdx + 1])} className="w-full lg:w-auto lg:min-w-72">
              <Check className="size-4" /> Continue
            </GButton>
          )}
          {!canAfford && section === 'finish' && <p className="text-xs text-destructive">Not enough cash.</p>}
        </footer>
      </div>
    </Scene>
  )
}

/* ------------------------------------------------------------------ */
/* Finish: gauges + start button                                        */
/* ------------------------------------------------------------------ */

function FinishPanel({ stats, idleRpm, electric, soundKind, soundOn, curve }: { stats: EngineStats; idleRpm: number; electric: boolean; soundKind: EngineSoundKind; soundOn: boolean; curve: { rpm: number; hp: number; torque: number }[] }) {
  const [running, setRunning] = useState(false)
  const [throttle, setThrottle] = useState(false)
  const [rpm, setRpm] = useState(0)
  const redline = electric ? 12000 : Math.round(stats.peakRpm * 1.15)
  const target = useRef(0)

  useEffect(() => {
    if (!running) {
      target.current = 0
      let raf = 0
      const tickDown = () => {
        setRpm((r) => {
          const n = r * 0.92
          return n < 20 ? 0 : n
        })
        raf = requestAnimationFrame(tickDown)
      }
      raf = requestAnimationFrame(tickDown)
      const stop = window.setTimeout(() => cancelAnimationFrame(raf), 1500)
      return () => {
        cancelAnimationFrame(raf)
        window.clearTimeout(stop)
      }
    }
    void startEngine({ kind: soundKind, idleRpm: Math.max(600, idleRpm || 900), electric, exhaust: { gain: 0.7, lowpass: 2600, bass: 2, rate: 1 } })
    let raf = 0
    let t = 0
    const loop = () => {
      t += 1 / 60
      const want = throttle ? redline * 0.93 : electric ? 900 : idleRpm + Math.sin(t * 7) * 40
      target.current = want
      setRpm((r) => {
        const k = throttle ? 0.055 : 0.08
        const n = r + (want - r) * k
        setEngineRpm(Math.max(600, n))
        return n
      })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      stopEngine()
    }
  }, [running, throttle, soundKind, idleRpm, electric, redline])

  const pct = Math.min(1, rpm / redline)
  const needle = -120 + pct * 240
  const peakPct = Math.min(1, stats.peakRpm / redline)

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex w-full items-center justify-center py-2">
        {/* small torque gauge */}
        <svg viewBox="0 0 100 100" className="absolute left-1 top-6 size-24 opacity-90 sm:size-28" aria-hidden="true">
          <circle cx="50" cy="50" r="44" fill="rgba(5,20,60,0.75)" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
          {Array.from({ length: 11 }).map((_, i) => {
            const a = (-120 + i * 24) * (Math.PI / 180)
            return <line key={i} x1={50 + Math.sin(a) * 36} y1={50 - Math.cos(a) * 36} x2={50 + Math.sin(a) * 42} y2={50 - Math.cos(a) * 42} stroke="white" strokeWidth={i % 5 === 0 ? 2 : 1} opacity={0.7} />
          })}
          <line x1="50" y1="50" x2={50 + Math.sin((-120 + pct * 240 * (0.6 + 0.4 * peakPct)) * (Math.PI / 180)) * 34} y2={50 - Math.cos((-120 + pct * 240 * (0.6 + 0.4 * peakPct)) * (Math.PI / 180)) * 34} stroke="#ff4d4d" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="50" cy="50" r="4" fill="white" />
          <text x="50" y="80" textAnchor="middle" fontSize="9" fill="white" opacity="0.8">
            Nm
          </text>
        </svg>
        {/* main tachometer */}
        <svg viewBox="0 0 200 200" className="size-52 sm:size-60" role="img" aria-label={`Tachometer ${Math.round(rpm)} rpm`}>
          <defs>
            <radialGradient id="tachbg" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#163a8a" />
              <stop offset="100%" stopColor="#061737" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="94" fill="url(#tachbg)" stroke="rgba(255,255,255,0.35)" strokeWidth="3" />
          <circle cx="100" cy="100" r="84" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="10" />
          {/* red zone */}
          <path d={arcPath(100, 100, 84, -120 + 240 * 0.82, 120)} fill="none" stroke="#ff3b3b" strokeWidth="10" strokeLinecap="butt" />
          {Array.from({ length: 13 }).map((_, i) => {
            const a = (-120 + i * 20) * (Math.PI / 180)
            return (
              <g key={i}>
                <line x1={100 + Math.sin(a) * 68} y1={100 - Math.cos(a) * 68} x2={100 + Math.sin(a) * 76} y2={100 - Math.cos(a) * 76} stroke="white" strokeWidth={i % 2 === 0 ? 3 : 1.5} opacity={0.85} />
                {i % 2 === 0 && (
                  <text x={100 + Math.sin(a) * 56} y={100 - Math.cos(a) * 56 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="white" opacity="0.85">
                    {Math.round((redline / 12) * i / 1000)}
                  </text>
                )}
              </g>
            )
          })}
          <motion.line x1="100" y1="100" x2="100" y2="34" stroke="white" strokeWidth="4" strokeLinecap="round" animate={{ rotate: needle }} style={{ originX: '100px', originY: '100px' }} transition={{ type: 'spring', stiffness: 180, damping: 20 }} />
          <circle cx="100" cy="100" r="9" fill="white" />
          <text x="100" y="140" textAnchor="middle" fontSize="12" fill="white" opacity="0.8">
            Rpm
          </text>
          <text x="100" y="160" textAnchor="middle" fontSize="18" fontWeight="700" fill="white">
            {Math.round(rpm)}
          </text>
        </svg>
      </div>

      <div className="flex flex-col items-center gap-1">
        <motion.button
          type="button"
          aria-pressed={running}
          aria-label={running ? 'Hold to rev, tap to stop the engine' : 'Press to start the engine'}
          disabled={!soundOn}
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            if (!running) sfx.tap()
            setRunning((v) => !v)
            setThrottle(false)
          }}
          onPointerDown={() => running && setThrottle(true)}
          onPointerUp={() => setThrottle(false)}
          onPointerLeave={() => setThrottle(false)}
          onPointerCancel={() => setThrottle(false)}
          className={cn('relative flex size-24 items-center justify-center rounded-full border-[6px] border-white/80 bg-[radial-gradient(circle_at_40%_35%,#4a5a7a,#0a1733_70%)] shadow-[0_10px_30px_rgba(0,0,0,0.6),inset_0_2px_10px_rgba(255,255,255,0.25)] disabled:opacity-40', running && 'border-cta')}
        >
          <Power className={cn('size-9', running ? 'text-cta' : 'text-white')} />
          {running && <motion.span className="absolute inset-0 rounded-full border-2 border-cta" animate={{ scale: [1, 1.25], opacity: [0.8, 0] }} transition={{ duration: 1.2, repeat: Infinity }} />}
        </motion.button>
        <span className="text-[12px] font-semibold">{running ? (throttle ? 'Revving…' : 'Hold to rev · tap to stop') : soundOn ? 'Press to start the engine' : 'Sound is off in settings'}</span>
      </div>

      <div className="panel-dark h-24 w-full rounded-lg p-2">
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
            <Area type="monotone" dataKey="torque" stroke="#1a8ef0" fill="transparent" strokeWidth={2} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex w-full items-center justify-between text-[11px] text-foreground/70">
        <span className="flex items-center gap-1">
          <Fuel className="size-3" /> “{stats.character}”
        </span>
        <span>Development {formatMoney(stats.devCost)} · {stats.devMonths} mo</span>
      </div>
    </div>
  )
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => [cx + Math.sin((a * Math.PI) / 180) * r, cy - Math.cos((a * Math.PI) / 180) * r]
  const [x0, y0] = p(a0)
  const [x1, y1] = p(a1)
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`
}

const DELTA_KEYS = ['hp', 'torque', 'economy', 'reliability', 'emissions', 'unitCost', 'weight', 'smoothness'] as const
type DeltaKey = (typeof DELTA_KEYS)[number]

function useDeltas(stats: EngineStats) {
  const prev = useRef(stats)
  const [deltas, setDeltas] = useState<Partial<Record<DeltaKey, number>>>({})
  useEffect(() => {
    const p = prev.current
    prev.current = stats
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
