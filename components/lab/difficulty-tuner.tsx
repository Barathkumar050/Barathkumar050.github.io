'use client'

import { useId, useMemo, useState } from 'react'

/**
 * A small flow-channel tuner. Challenge and skill curves are plotted over
 * 20 levels; the band between anxiety and boredom is the "flow channel".
 */
const LEVELS = 20
const W = 600
const H = 300
const PAD = 28

function toX(i: number) {
  return PAD + (i / (LEVELS - 1)) * (W - PAD * 2)
}
function toY(v: number) {
  return H - PAD - Math.min(1, Math.max(0, v)) * (H - PAD * 2)
}
function pathFrom(values: number[]) {
  return values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`).join(' ')
}

export function DifficultyTuner() {
  const [ramp, setRamp] = useState(70)
  const [spikes, setSpikes] = useState(30)
  const [skill, setSkill] = useState(50)
  const id = useId()

  const { challenge, skillCurve, verdict, stalls, bored } = useMemo(() => {
    const challenge: number[] = []
    const skillCurve: number[] = []
    for (let i = 0; i < LEVELS; i++) {
      const t = i / (LEVELS - 1)
      const base = 0.12 + t * (ramp / 100) * 0.85
      const spike = (i % 5 === 4 ? 1 : 0) * (spikes / 100) * 0.3
      challenge.push(base + spike)
      skillCurve.push(0.1 + Math.pow(t, 1.35 - (skill / 100) * 0.6) * 0.8)
    }
    let stalls = 0
    let bored = 0
    for (let i = 0; i < LEVELS; i++) {
      const gap = challenge[i] - skillCurve[i]
      if (gap > 0.18) stalls++
      if (gap < -0.18) bored++
    }
    let verdict = 'In the flow channel'
    if (stalls > 3) verdict = 'Too punishing early'
    else if (bored > 3) verdict = 'Players will coast'
    else if (stalls > 0 && bored > 0) verdict = 'Swingy, but recoverable'
    return { challenge, skillCurve, verdict, stalls, bored }
  }, [ramp, spikes, skill])

  const flowBand = useMemo(() => {
    const upper = skillCurve.map((v) => v + 0.18)
    const lower = skillCurve.map((v) => v - 0.18)
    const top = upper.map((v, i) => `${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`).join(' L ')
    const bottom = lower
      .map((v, i) => `${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`)
      .reverse()
      .join(' L ')
    return `M ${top} L ${bottom} Z`
  }, [skillCurve])

  const healthy = verdict === 'In the flow channel'

  return (
    <div className="surface-panel corner-marks grid gap-6 rounded-xl p-5 md:grid-cols-[1fr_260px] md:p-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Experiment 01</p>
            <h3 className="font-display text-lg font-semibold tracking-tight">Flow channel tuner</h3>
          </div>
          <p
            role="status"
            aria-live="polite"
            className={`rounded-md border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] ${
              healthy ? 'border-primary/50 bg-primary/10 text-primary' : 'border-accent/50 bg-accent/10 text-accent'
            }`}
          >
            {verdict}
          </p>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full rounded-lg border border-border bg-background"
          role="img"
          aria-label={`Chart of challenge versus player skill across ${LEVELS} levels. ${stalls} levels are too hard, ${bored} are too easy.`}
        >
          <defs>
            <pattern id={`${id}-grid`} width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill={`url(#${id}-grid)`} />
          <path d={flowBand} fill="var(--cyan)" fillOpacity="0.08" stroke="none" />
          <path d={pathFrom(skillCurve)} fill="none" stroke="var(--cyan)" strokeWidth="2" strokeDasharray="4 4" />
          <path d={pathFrom(challenge)} fill="none" stroke="var(--amber)" strokeWidth="2.5" strokeLinejoin="round" />
          {challenge.map((c, i) => {
            const gap = c - skillCurve[i]
            const flag = gap > 0.18 || gap < -0.18
            return flag ? (
              <circle key={i} cx={toX(i)} cy={toY(c)} r="4" fill="var(--background)" stroke={gap > 0 ? 'var(--destructive)' : 'var(--muted-foreground)'} strokeWidth="2" />
            ) : null
          })}
          <text x={PAD} y={H - 8} fill="var(--muted-foreground)" fontSize="10" fontFamily="monospace">
            LEVEL 1
          </text>
          <text x={W - PAD} y={H - 8} fill="var(--muted-foreground)" fontSize="10" fontFamily="monospace" textAnchor="end">
            LEVEL {LEVELS}
          </text>
          <text x={PAD} y={18} fill="var(--amber)" fontSize="10" fontFamily="monospace">
            CHALLENGE
          </text>
          <text x={PAD + 84} y={18} fill="var(--cyan)" fontSize="10" fontFamily="monospace">
            SKILL
          </text>
        </svg>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-md border border-border p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Stall points</dt>
            <dd className="font-display text-2xl font-semibold">{stalls}</dd>
          </div>
          <div className="rounded-md border border-border p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Boredom points</dt>
            <dd className="font-display text-2xl font-semibold">{bored}</dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col gap-5">
        <Slider id={`${id}-ramp`} label="Difficulty ramp" hint="How steeply challenge rises" value={ramp} onChange={setRamp} />
        <Slider id={`${id}-spikes`} label="Boss spikes" hint="Every 5th level gets a spike" value={spikes} onChange={setSpikes} />
        <Slider id={`${id}-skill`} label="Skill growth" hint="How fast players learn" value={skill} onChange={setSkill} />
        <p className="text-xs leading-relaxed text-muted-foreground">
          The dashed line is expected player skill; the shaded band is the flow channel. Push the amber curve out of
          the band and you get stalls (too hard) or coasting (too easy). This is the mental model behind the puzzle
          chains in Doom Doors and the tech pacing in Tycoon.
        </p>
      </div>
    </div>
  )
}

function Slider({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string
  label: string
  hint: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="font-display text-sm font-semibold tracking-tight">
          {label}
        </label>
        <span className="font-mono text-xs text-primary">{value}</span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-describedby={`${id}-hint`}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-[var(--cyan)]"
      />
      <span id={`${id}-hint`} className="text-xs text-muted-foreground">
        {hint}
      </span>
    </div>
  )
}
