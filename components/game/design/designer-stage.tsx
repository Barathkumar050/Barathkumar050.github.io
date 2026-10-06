'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, motion } from 'motion/react'
import { Box, Image as ImageIcon } from 'lucide-react'
import { BikeRender } from '../bike-sprite'
import type { BikeCategory, BikeStats, Finish } from '@/lib/game/types'
import type { BikeSpec } from '@/lib/game/spec'
import { cn } from '@/lib/utils'
import { sfx } from '@/lib/game/audio'

const Bike3D = dynamic(() => import('./bike-3d').then((m) => m.Bike3D), {
  ssr: false,
  loading: () => <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-foreground/60">Loading 3D studio…</div>,
})

type Bike3DSpec = BikeSpec

/**
 * The CCT "project stage": a dashed glass box with the bike render in the middle,
 * part-swap bounce animation, a 2D/3D toggle and floating stat deltas.
 */
export function DesignerStage({
  category,
  paint,
  finish,
  spec3d,
  stats,
  swapKey,
  buildStage,
  stageLabel,
  overlayTop,
  overlayBottom,
  className,
}: {
  category: BikeCategory
  paint: string
  finish: Finish
  spec3d: Bike3DSpec
  stats: BikeStats
  swapKey: string
  buildStage?: number
  stageLabel?: string
  overlayTop?: ReactNode
  overlayBottom?: ReactNode
  className?: string
}) {
  const [view, setView] = useState<'2d' | '3d'>('3d')
  const [bounce, setBounce] = useState(0)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    setBounce((b) => b + 1)
  }, [swapKey])

  return (
    <div className={cn('dashed-stage glass-inset relative flex flex-col overflow-hidden rounded-3xl', className)}>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3">
        <div className="pointer-events-auto flex min-w-0 flex-col gap-1">{overlayTop}</div>
        <div className="pointer-events-auto flex gap-1 rounded-xl bg-black/30 p-1 backdrop-blur">
          <button
            type="button"
            aria-label="Studio render"
            aria-pressed={view === '2d'}
            onClick={() => {
              sfx.tap()
              setView('2d')
            }}
            className={cn('rounded-lg p-1.5 transition-colors', view === '2d' ? 'bg-white text-primary' : 'text-foreground/70 hover:text-foreground')}
          >
            <ImageIcon className="size-4" />
          </button>
          <button
            type="button"
            aria-label="3D view"
            aria-pressed={view === '3d'}
            onClick={() => {
              sfx.tap()
              setView('3d')
            }}
            className={cn('rounded-lg p-1.5 transition-colors', view === '3d' ? 'bg-white text-primary' : 'text-foreground/70 hover:text-foreground')}
          >
            <Box className="size-4" />
          </button>
        </div>
      </div>

      <div className={cn('relative flex min-h-0 flex-1 items-center justify-center', view === '3d' ? 'p-0' : 'px-6 pt-14 pb-12')}>
        {view === '3d' ? (
          <>
            <Bike3D className="h-full w-full" spec={spec3d} stage={buildStage} swapKey={swapKey} />
            {stageLabel && (
              <div className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-black/35 px-3 py-1 text-[11px] uppercase tracking-widest text-foreground/80 backdrop-blur">
                Building: {stageLabel}
              </div>
            )}
          </>
        ) : (
          <motion.div
            key={bounce}
            initial={bounce === 0 ? false : { y: -22, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18, mass: 0.9 }}
            className="flex h-full w-full items-center justify-center"
          >
            <BikeRender category={category} paint={paint} finish={finish} className="h-full" />
          </motion.div>
        )}
        <div className="pointer-events-none absolute top-14 left-3 flex flex-col gap-1">
          <DeltaBadges stats={stats} />
        </div>
      </div>

      {overlayBottom && <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 p-3">{overlayBottom}</div>}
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

export function DeltaBadges({ stats }: { stats: BikeStats }) {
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
        <motion.span
          key={b.id}
          initial={{ opacity: 0, x: -12, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ delay: i * 0.05, duration: 0.2 }}
          className={cn('rounded-md px-2 py-0.5 text-[12px] font-bold tabular-nums shadow-md', b.good ? 'money-fill text-foreground' : 'bg-destructive text-foreground')}
        >
          {b.label} {b.delta > 0 ? '+' : ''}
          {b.delta}
        </motion.span>
      ))}
    </AnimatePresence>
  )
}
