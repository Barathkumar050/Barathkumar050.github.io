'use client'

import { useEffect, useMemo, useState } from 'react'
import { useGame } from '@/lib/game/store'
import { calcEngineStats, cylindersForLayout, displacementCc, dynoCurve, layoutLabel } from '@/lib/game/sim/engine'
import { formatMoney, uid } from '@/lib/game/sim/tick'
import { BATTERY_CHEMS, CAM_TYPES, COOLING, ENGINE_LAYOUTS, ENGINE_MATERIALS, FUEL_SYSTEMS, IGNITIONS, MOTOR_TYPES, TUNES, optionAvailable, type PartOption } from '@/lib/game/data/parts'
import { TECH_MAP } from '@/lib/game/data/tech'
import type { BatteryChem, CamType, Cooling, EngineDesign, EngineLayout, EngineMaterial, EngineTune, FuelSystem, Ignition, MotorType } from '@/lib/game/types'
import { GButton, OptionGrid, Panel, Segmented, Slider, Stat, StatBar } from '../ui'
import { sfx, startEngine, setEngineRpm, stopEngine } from '@/lib/game/audio'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react'

type Draft = Omit<EngineDesign, 'stats' | 'id' | 'createdYear' | 'status' | 'devMonthsLeft'>

export function EngineDesigner({ onClose }: { onClose: () => void }) {
  const game = useGame((s) => s.game)!
  const addEngine = useGame((s) => s.addEngine)
  const showToast = useGame((s) => s.showToast)
  const soundOn = useGame((s) => s.settings.sound)
  const evUnlocked = game.unlockedTech.includes('ev_drivetrain')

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

  useEffect(() => {
    if (!listening) return
    const idleRpm = draft.type === 'electric' ? 1500 : 1100
    startEngine({ rpm: idleRpm, cylinders: draft.cylinders, electric: draft.type === 'electric' })
    let t = 0
    const id = window.setInterval(() => {
      t += 0.05
      const rpm = idleRpm + (Math.sin(t) * 0.5 + 0.5) * (stats.peakRpm - idleRpm)
      setEngineRpm(rpm, draft.cylinders, draft.type === 'electric')
    }, 50)
    return () => {
      window.clearInterval(id)
      stopEngine()
    }
  }, [listening, draft.cylinders, draft.type, stats.peakRpm])

  useEffect(() => () => stopEngine(), [])

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))
  const opts = <T extends string>(list: PartOption<T>[]) =>
    list.map((o) => {
      const ok = optionAvailable(o, game.unlockedTech, game.year)
      const tech = o.tech ? TECH_MAP[o.tech] : null
      return { id: o.id, name: o.name, description: o.description, locked: !ok, lockedReason: !ok ? (tech ? `Research: ${tech.name}` : `From ${o.year}`) : undefined, meta: o.cost ? `+${formatMoney(o.cost)}/unit` : undefined }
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

  return (
    <>
      <header className="flex items-center gap-3">
        <button type="button" aria-label="Back" onClick={onClose} className="rounded-md p-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-5" />
        </button>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-[11px] uppercase tracking-widest text-muted-foreground">Engine designer</span>
          <input value={draft.name} onChange={(e) => set('name', e.target.value.slice(0, 28))} aria-label="Engine name" className="w-full bg-transparent font-heading text-2xl font-bold uppercase outline-none focus:text-primary" />
        </div>
      </header>

      <Panel>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-heading text-3xl font-bold tabular-nums leading-none">
              {stats.hp} <span className="text-base text-muted-foreground">hp</span>
            </span>
            <span className="text-xs text-muted-foreground">
              {draft.type === 'electric' ? `${draft.motorKw} kW · ${draft.batteryKwh} kWh pack` : `${layoutLabel(draft.layout, draft.cylinders)} · ${stats.displacement}cc · ${stats.torque} Nm @ ${stats.peakRpm} rpm`}
            </span>
          </div>
          <GButton size="sm" variant={listening ? 'primary' : 'secondary'} disabled={!soundOn} onClick={() => setListening((v) => !v)}>
            {listening ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            {listening ? 'Stop' : 'Listen'}
          </GButton>
        </div>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={curve} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="hpg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="rpm" tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="hp" stroke="var(--primary)" fill="url(#hpg)" strokeWidth={2} name="hp" />
              <Area type="monotone" dataKey="torque" stroke="var(--accent)" fill="transparent" strokeWidth={2} name="Nm" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-1 text-center text-xs text-muted-foreground italic">&ldquo;{stats.character}&rdquo;</p>
      </Panel>

      <div className="grid grid-cols-2 gap-2">
        <StatBar label="Reliability" value={stats.reliability} hint="High compression and extreme power per litre hurt reliability. Simple parts and more engineers help." />
        <StatBar label="Smoothness" value={stats.smoothness} tone="ev" />
        <StatBar label="Economy" value={draft.type === 'electric' ? 100 - Math.min(90, stats.economy) : Math.min(100, stats.economy * 1.6)} suffix={draft.type === 'electric' ? ` (${stats.economy} Wh/km)` : ` (${stats.economy} km/l)`} tone="muted" />
        <StatBar label="Emissions" value={stats.emissions} tone={stats.emissions > 60 ? 'danger' : 'warning'} hint="Regulations tighten over time. High emissions block sales in strict regions later in the game." />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Weight" value={`${stats.weight} kg`} />
        <Stat label="Unit cost" value={formatMoney(stats.unitCost)} />
        <Stat label="Dev" value={formatMoney(stats.devCost)} sub={`${stats.devMonths} months`} />
      </div>

      <Segmented
        options={[
          { id: 'ice', label: 'Combustion' },
          { id: 'electric', label: evUnlocked ? 'Electric' : 'Electric (locked)', disabled: !evUnlocked },
        ]}
        value={draft.type}
        onChange={(v) => set('type', v)}
      />

      {draft.type === 'ice' ? (
        <>
          <Panel title="Layout">
            <OptionGrid options={opts(ENGINE_LAYOUTS)} value={draft.layout} onChange={(v) => {
              const cyls = cylindersForLayout(v)
              const fallback = v === 'inline' ? 4 : v === 'v' ? 2 : cyls[0]
              setDraft((d) => ({ ...d, layout: v as EngineLayout, cylinders: cyls.includes(d.cylinders) && !(v === 'v' && d.cylinders === 4) ? d.cylinders : fallback }))
            }} />
            {cylinderChoices.length > 1 && (
              <div className="mt-3">
                <Segmented
                  options={cylinderChoices.map((c) => {
                    const need = draft.layout === 'inline' ? (c === 3 ? 'inline_triple' : c === 6 ? 'inline_six' : null) : draft.layout === 'v' && c === 4 ? 'v_four' : null
                    const locked = !!need && !game.unlockedTech.includes(need)
                    return { id: String(c), label: `${c} cyl${locked ? ' (R&D)' : ''}`, disabled: locked }
                  })}
                  value={String(draft.cylinders)}
                  onChange={(v) => set('cylinders', Number(v))}
                />
              </div>
            )}
          </Panel>

          <Panel title="Dimensions">
            <div className="flex flex-col gap-3">
              <Slider label="Bore" value={draft.bore} min={40} max={110} onChange={(v) => set('bore', v)} format={(v) => `${v} mm`} />
              <Slider label="Stroke" value={draft.stroke} min={35} max={110} onChange={(v) => set('stroke', v)} format={(v) => `${v} mm`} />
              <Slider label="Compression ratio" value={draft.compression} min={7} max={14} step={0.1} onChange={(v) => set('compression', v)} format={(v) => `${v.toFixed(1)}:1`} />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Displacement</span>
                <span className="font-mono text-foreground">{Math.round(displacementCc(draft.bore, draft.stroke, draft.cylinders))} cc</span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Bore/stroke</span>
                <span className="font-mono text-foreground">
                  {(draft.bore / draft.stroke).toFixed(2)} {draft.bore / draft.stroke > 1.05 ? '(oversquare — revvy)' : draft.bore / draft.stroke < 0.95 ? '(undersquare — torquey)' : '(square)'}
                </span>
              </div>
              <Segmented
                options={[
                  { id: '2', label: '2 valves' },
                  { id: '4', label: '4 valves', disabled: !game.unlockedTech.includes('four_valve') },
                ]}
                value={String(draft.valves)}
                onChange={(v) => set('valves', Number(v) as 2 | 4)}
              />
            </div>
          </Panel>

          <Panel title="Valvetrain">
            <OptionGrid options={opts(CAM_TYPES)} value={draft.cam} onChange={(v) => set('cam', v as CamType)} />
          </Panel>
          <Panel title="Cooling">
            <OptionGrid options={opts(COOLING)} value={draft.cooling} onChange={(v) => set('cooling', v as Cooling)} cols={3} />
          </Panel>
          <Panel title="Fuel system">
            <OptionGrid options={opts(FUEL_SYSTEMS)} value={draft.fuel} onChange={(v) => set('fuel', v as FuelSystem)} />
          </Panel>
          <Panel title="Ignition">
            <OptionGrid options={opts(IGNITIONS)} value={draft.ignition} onChange={(v) => set('ignition', v as Ignition)} cols={3} />
          </Panel>
          <Panel title="Block material">
            <OptionGrid options={opts(ENGINE_MATERIALS)} value={draft.material} onChange={(v) => set('material', v as EngineMaterial)} cols={3} />
          </Panel>
          <Panel title="Tune">
            <OptionGrid options={opts(TUNES)} value={draft.tune} onChange={(v) => set('tune', v as EngineTune)} cols={3} />
          </Panel>
        </>
      ) : (
        <>
          <Panel title="Motor & battery">
            <div className="flex flex-col gap-3">
              <Slider label="Motor power" value={draft.motorKw} min={5} max={200} step={5} onChange={(v) => set('motorKw', v)} format={(v) => `${v} kW`} />
              <Slider label="Battery capacity" value={draft.batteryKwh} min={2} max={30} step={0.5} onChange={(v) => set('batteryKwh', v)} format={(v) => `${v} kWh`} />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Estimated range</span>
                <span className="font-mono text-foreground">{Math.round((draft.batteryKwh * 1000) / stats.economy)} km</span>
              </div>
            </div>
          </Panel>
          <Panel title="Battery chemistry">
            <OptionGrid options={opts(BATTERY_CHEMS)} value={draft.chemistry} onChange={(v) => set('chemistry', v as BatteryChem)} />
          </Panel>
          <Panel title="Motor type">
            <OptionGrid options={opts(MOTOR_TYPES)} value={draft.motorType} onChange={(v) => set('motorType', v as MotorType)} cols={3} />
          </Panel>
        </>
      )}

      <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
        <GButton block size="lg" disabled={game.cash < stats.devCost} onClick={commit}>
          Develop for {formatMoney(stats.devCost)} · {stats.devMonths} mo
        </GButton>
        {game.cash < stats.devCost && <p className="mt-1 text-center text-xs text-destructive">Not enough cash.</p>}
      </div>
    </>
  )
}
