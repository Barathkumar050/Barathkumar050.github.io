'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useSpring } from 'motion/react'
import { ArrowRight, Coins, FlaskConical, Lightbulb, RotateCcw, Rocket, Star, Users, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * A tiny playable version of the Motorcycle Company Tycoon core loop.
 * Engineer motors for research points, research to unlock tech, launch bikes for cash and fans.
 * The numbers are tuned so the loop closes in about ten clicks.
 */

const ENGINES = ['Single', 'Parallel-Twin', 'V-Twin', 'Inline-3', 'Boxer', 'Inline-4', 'V4', 'Rotary', 'Electric']
const TECH = ['Disc brakes', 'Fuel injection', 'Liquid cooling', 'Monoshock', 'Ride-by-wire', 'Traction control']
const COST = { engineer: 400, research: 120, launch: 300 }

type ResourceKey = 'cash' | 'rp' | 'fans'
type Resources = Record<ResourceKey, number>
type Float = { id: number; key: ResourceKey; text: string }

const START: Resources = { cash: 1000, rp: 0, fans: 0 }

export function LoopPlayground() {
  const [res, setRes] = useState<Resources>(START)
  const [tech, setTech] = useState(0)
  const [engines, setEngines] = useState(0)
  const [launches, setLaunches] = useState(0)
  const [year, setYear] = useState(1960)
  const [log, setLog] = useState('Workshop opened. Seed capital in hand.')
  const [lastScore, setLastScore] = useState<number | null>(null)
  const [floats, setFloats] = useState<Float[]>([])
  const idRef = useRef(0)

  const push = useCallback((items: { key: ResourceKey; text: string }[]) => {
    const next = items.map((f) => ({ ...f, id: ++idRef.current }))
    setFloats((prev) => [...prev, ...next])
    window.setTimeout(() => {
      setFloats((prev) => prev.filter((f) => !next.some((n) => n.id === f.id)))
    }, 900)
  }, [])

  // Fans are a slow passive income so the board never fully stalls.
  useEffect(() => {
    if (res.fans === 0) return
    const t = window.setInterval(() => {
      setRes((r) => ({ ...r, cash: r.cash + Math.max(1, Math.round(r.fans * 0.04)) }))
    }, 1600)
    return () => window.clearInterval(t)
  }, [res.fans])

  const engineer = () => {
    if (res.cash < COST.engineer) return
    const rpGain = 60 + tech * 15
    const fanGain = 25
    setRes((r) => ({ cash: r.cash - COST.engineer, rp: r.rp + rpGain, fans: r.fans + fanGain }))
    setEngines((n) => n + 1)
    setYear((y) => y + 1)
    setLog(`Validated a ${ENGINES[engines % ENGINES.length]} on the dyno. The press takes notes.`)
    push([
      { key: 'cash', text: `-${COST.engineer}` },
      { key: 'rp', text: `+${rpGain}` },
      { key: 'fans', text: `+${fanGain}` },
    ])
  }

  const research = () => {
    if (res.rp < COST.research || tech >= TECH.length) return
    setRes((r) => ({ ...r, rp: r.rp - COST.research }))
    setTech((t) => t + 1)
    setYear((y) => y + 1)
    setLog(`Unlocked ${TECH[tech]}. Every future bike reviews higher.`)
    push([{ key: 'rp', text: `-${COST.research}` }])
  }

  const launch = () => {
    if (res.cash < COST.launch) return
    const score = Math.min(5, 1.4 + tech * 0.6)
    const revenue = Math.round((520 + tech * 240) * (1 + res.fans / 700))
    const fanGain = 90 + tech * 30
    setRes((r) => ({ ...r, cash: r.cash - COST.launch + revenue, fans: r.fans + fanGain }))
    setLaunches((n) => n + 1)
    setYear((y) => y + 1)
    setLastScore(score)
    setLog(`Launched at a ${tech >= 4 ? 'World Premiere Keynote' : tech >= 2 ? 'National Motor Expo' : 'Showroom Preview'}. Reviewers scored it ${score.toFixed(1)} / 5.`)
    push([
      { key: 'cash', text: `+${revenue - COST.launch}` },
      { key: 'fans', text: `+${fanGain}` },
    ])
  }

  const reset = () => {
    setRes(START)
    setTech(0)
    setEngines(0)
    setLaunches(0)
    setYear(1960)
    setLastScore(null)
    setLog('Workshop opened. Seed capital in hand.')
  }

  const complete = tech >= TECH.length
  const turn = year - 1960

  return (
    <div className="ink-card flex flex-col gap-5 p-5 md:p-6" aria-label="Playable core loop demo">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="sticker w-fit bg-p1 text-p1-foreground">
            <span className="size-1.5 rounded-full bg-ink" aria-hidden />
            Playable
          </span>
          <h2 className="font-display text-xl font-bold tracking-tight">The Tycoon core loop</h2>
        </div>
        <div className="flex flex-col items-end gap-0.5 text-right">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Year</span>
          <span className="font-display text-2xl font-extrabold tabular-nums tracking-tight">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={year}
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -12, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="inline-block"
              >
                {year}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2.5">
        <ResourceChip label="Cash" icon={Coins} value={res.cash} prefix="$" floats={floats.filter((f) => f.key === 'cash')} tone="p1" />
        <ResourceChip label="R&D" icon={Lightbulb} value={res.rp} suffix=" RP" floats={floats.filter((f) => f.key === 'rp')} tone="p2" />
        <ResourceChip label="Fans" icon={Users} value={res.fans} floats={floats.filter((f) => f.key === 'fans')} tone="ink" />
      </dl>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          <span>Tech tree</span>
          <span className="text-foreground">{complete ? 'Complete' : `Next: ${TECH[tech]}`}</span>
        </div>
        <ol className="flex items-center gap-1.5" aria-label={`${tech} of ${TECH.length} technologies unlocked`}>
          {TECH.map((t, i) => {
            const unlocked = i < tech
            return (
              <li key={t} className="flex flex-1 items-center gap-1.5">
                <motion.span
                  layout
                  animate={unlocked ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-ink text-[10px] font-bold',
                    unlocked ? 'bg-p2 text-p2-foreground' : 'bg-card text-muted-foreground',
                  )}
                  title={t}
                >
                  {i + 1}
                </motion.span>
                {i < TECH.length - 1 && (
                  <span className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-border" aria-hidden>
                    <motion.span
                      className="absolute inset-y-0 left-0 bg-p2"
                      initial={false}
                      animate={{ width: i < tech - 1 ? '100%' : '0%' }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </div>

      <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-stretch">
        <ActionButton
          icon={Wrench}
          label="Engineer motor"
          cost={`$${COST.engineer}`}
          gain={`+${60 + tech * 15} RP`}
          onClick={engineer}
          disabled={res.cash < COST.engineer}
          tone="ghost"
        />
        <LoopArrow />
        <ActionButton
          icon={FlaskConical}
          label="Research tech"
          cost={`${COST.research} RP`}
          gain={complete ? 'Maxed' : `Unlock ${tech + 1}/${TECH.length}`}
          onClick={research}
          disabled={res.rp < COST.research || complete}
          tone="p2"
        />
        <LoopArrow />
        <ActionButton
          icon={Rocket}
          label="Launch bike"
          cost={`$${COST.launch}`}
          gain={`~$${Math.round((520 + tech * 240) * (1 + res.fans / 700))}`}
          onClick={launch}
          disabled={res.cash < COST.launch}
          tone="p1"
        />
      </div>

      <div className="flex min-h-[3.25rem] items-center gap-3 rounded-xl border-2 border-dashed border-ink/40 bg-surface px-4 py-2.5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={log}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="flex-1 text-sm leading-snug text-pretty"
          >
            {log}
          </motion.p>
        </AnimatePresence>
        {lastScore !== null && (
          <span className="flex shrink-0 items-center gap-0.5" aria-label={`Latest review ${lastScore.toFixed(1)} out of 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn('size-3.5', i < Math.round(lastScore) ? 'fill-p1 text-ink' : 'text-ink/30')}
                strokeWidth={2.2}
                aria-hidden
              />
            ))}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        <span>
          Turn {turn} · {engines} motors · {launches} launches
        </span>
        <div className="flex items-center gap-3">
          <AnimatePresence>
            {complete && (
              <motion.span
                initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
                animate={{ scale: 1, rotate: -3, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                className="sticker bg-p2 text-p2-foreground"
              >
                Isle of Man TT unlocked
              </motion.span>
            )}
          </AnimatePresence>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-foreground transition-colors hover:bg-secondary"
          >
            <RotateCcw className="size-3" aria-hidden />
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */

function ResourceChip({
  label,
  icon: Icon,
  value,
  prefix = '',
  suffix = '',
  floats,
  tone,
}: {
  label: string
  icon: typeof Coins
  value: number
  prefix?: string
  suffix?: string
  floats: Float[]
  tone: 'p1' | 'p2' | 'ink'
}) {
  const toneText = tone === 'p1' ? 'text-p1' : tone === 'p2' ? 'text-p2' : 'text-foreground'
  const toneBg = tone === 'p1' ? 'bg-p1' : tone === 'p2' ? 'bg-p2' : 'bg-ink'
  return (
    <div className="relative flex flex-col gap-1 overflow-visible rounded-xl border-2 border-ink bg-surface px-3 py-2.5">
      <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        <span className={cn('flex size-4 items-center justify-center rounded-sm', toneBg)} aria-hidden>
          <Icon className={cn('size-2.5', tone === 'p1' ? 'text-ink' : 'text-background')} strokeWidth={2.5} />
        </span>
        {label}
      </dt>
      <dd className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
        <AnimatedNumber value={value} prefix={prefix} suffix={suffix} />
      </dd>
      <AnimatePresence>
        {floats.map((f, i) => (
          <motion.span
            key={f.id}
            initial={{ opacity: 0, y: 4, scale: 0.9 }}
            animate={{ opacity: 1, y: -22 - i * 14, scale: 1 }}
            exit={{ opacity: 0, y: -36 - i * 14 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className={cn('pointer-events-none absolute top-1 right-2 font-mono text-[11px] font-bold', f.text.startsWith('-') ? 'text-destructive' : toneText)}
            aria-hidden
          >
            {f.text}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}

function AnimatedNumber({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const mv = useMotionValue(value)
  const spring = useSpring(mv, { stiffness: 140, damping: 22 })
  const [display, setDisplay] = useState(value)
  useEffect(() => {
    mv.set(value)
  }, [value, mv])
  useMotionValueEvent(spring, 'change', (v) => setDisplay(Math.round(v)))
  return (
    <span className="tabular-nums">
      {prefix}
      {display.toLocaleString()}
      <span className="text-xs font-semibold text-muted-foreground">{suffix}</span>
    </span>
  )
}

function ActionButton({
  icon: Icon,
  label,
  cost,
  gain,
  onClick,
  disabled,
  tone,
}: {
  icon: typeof Wrench
  label: string
  cost: string
  gain: string
  onClick: () => void
  disabled: boolean
  tone: 'ghost' | 'p1' | 'p2'
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      className={cn(
        'group flex min-h-[4.5rem] flex-col items-start justify-between gap-2 rounded-xl border-2 border-ink px-3.5 py-3 text-left shadow-[3px_3px_0_var(--ink)] transition-[transform,box-shadow,opacity] duration-200',
        'enabled:hover:-translate-x-0.5 enabled:hover:-translate-y-0.5 enabled:hover:shadow-[5px_5px_0_var(--ink)] enabled:active:translate-x-0.5 enabled:active:translate-y-0.5 enabled:active:shadow-none',
        'disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-[3px_3px_0_var(--ink)]',
        tone === 'p1' && 'bg-p1 text-p1-foreground',
        tone === 'p2' && 'bg-p2 text-p2-foreground',
        tone === 'ghost' && 'bg-card text-foreground',
      )}
    >
      <span className="flex w-full items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-display text-sm font-bold tracking-tight">
          <Icon className="size-4 transition-transform duration-300 group-enabled:group-hover:-rotate-12" aria-hidden />
          {label}
        </span>
      </span>
      <span className={cn('flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]', tone === 'ghost' ? 'text-muted-foreground' : 'opacity-80')}>
        <span>Cost {cost}</span>
        <span>{gain}</span>
      </span>
    </motion.button>
  )
}

function LoopArrow() {
  return (
    <span className="hidden items-center justify-center text-ink/50 sm:flex" aria-hidden>
      <ArrowRight className="size-4" />
    </span>
  )
}
