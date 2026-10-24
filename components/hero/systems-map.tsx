'use client'

import { useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { cn } from '@/lib/utils'

/**
 * The core economic loop from Motorcycle Company Tycoon, drawn as a live systems map.
 * Each node is a real resource or stage in the shipped game.
 */
const nodes = [
  { id: 'engine', label: 'Engineer motor', detail: '+RP, +250 fans per validated engine', x: 50, y: 12, tone: 'cyan' },
  { id: 'rp', label: 'Research Points', detail: 'Spent on a 69-node historical tech tree', x: 85, y: 34, tone: 'amber' },
  { id: 'tech', label: 'Unlock tech', detail: 'ABS, traction control, carbon fibre, EV', x: 82, y: 72, tone: 'cyan' },
  { id: 'review', label: 'Fan reviews', detail: '4 reviewers, 7 axes, score out of 10', x: 50, y: 90, tone: 'amber' },
  { id: 'demand', label: 'Market demand', detail: 'Reputation x Fans x Price elasticity', x: 18, y: 72, tone: 'cyan' },
  { id: 'cash', label: 'Cash & brand', detail: 'Funds production, plants, racing', x: 15, y: 34, tone: 'amber' },
] as const

type NodeId = (typeof nodes)[number]['id']

const edges: [NodeId, NodeId][] = [
  ['engine', 'rp'],
  ['rp', 'tech'],
  ['tech', 'review'],
  ['review', 'demand'],
  ['demand', 'cash'],
  ['cash', 'engine'],
]

const byId = Object.fromEntries(nodes.map((n) => [n.id, n])) as Record<NodeId, (typeof nodes)[number]>

export function SystemsMap({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<NodeId>('engine')

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 20 })
  const sy = useSpring(my, { stiffness: 120, damping: 20 })
  const rotateX = useTransform(sy, [-0.5, 0.5], [6, -6])
  const rotateY = useTransform(sx, [-0.5, 0.5], [-8, 8])

  const current = byId[active]

  return (
    <motion.div
      onMouseMove={(e) => {
        if (reduce) return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onMouseLeave={() => {
        mx.set(0)
        my.set(0)
      }}
      style={{ rotateX: reduce ? 0 : rotateX, rotateY: reduce ? 0 : rotateY, transformPerspective: 1200 }}
      className={cn('relative aspect-square w-full select-none', className)}
    >
      {/* Outer HUD ring */}
      <div className="absolute inset-0 rounded-full border border-border" aria-hidden />
      <div className="absolute inset-[7%] rounded-full border border-dashed border-primary/20" aria-hidden />
      <div className="absolute inset-[7%] overflow-hidden rounded-full" aria-hidden>
        <div className="animate-sweep absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0deg,transparent_300deg,color-mix(in_oklab,var(--cyan)_22%,transparent)_360deg)]" />
      </div>
      <div className="bg-grid-fine mask-fade-radial absolute inset-[7%] rounded-full opacity-70" aria-hidden />

      {/* Corner readouts */}
      <Readout className="top-0 left-0" label="Loop" value="Tycoon core" />
      <Readout className="top-0 right-0 text-right" label="Nodes" value="06" />
      <Readout className="bottom-0 left-0" label="Status" value="Live" dot />
      <Readout className="right-0 bottom-0 text-right" label="Build" value="v1.0" />

      {/* Graph */}
      <svg viewBox="0 0 100 100" className="absolute inset-[12%] size-[76%] overflow-visible" role="img" aria-label="Diagram of the core economic loop: engineer motor, research points, unlock tech, fan reviews, market demand, cash and brand, back to engineer motor.">
        <defs>
          <linearGradient id="edge" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--cyan)" stopOpacity="0.1" />
            <stop offset="1" stopColor="var(--cyan)" stopOpacity="0.8" />
          </linearGradient>
        </defs>
        {edges.map(([a, b]) => {
          const A = byId[a]
          const B = byId[b]
          const hot = a === active || b === active
          return (
            <g key={`${a}-${b}`}>
              <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="var(--border)" strokeWidth="0.6" />
              <line
                x1={A.x}
                y1={A.y}
                x2={B.x}
                y2={B.y}
                stroke={hot ? 'var(--cyan)' : 'var(--muted-foreground)'}
                strokeOpacity={hot ? 0.9 : 0.35}
                strokeWidth={hot ? 0.9 : 0.5}
                strokeDasharray="3 5"
                className={reduce ? undefined : 'animate-dash'}
              />
            </g>
          )
        })}
        {nodes.map((n) => {
          const isActive = n.id === active
          const color = n.tone === 'amber' ? 'var(--amber)' : 'var(--cyan)'
          return (
            <g
              key={n.id}
              tabIndex={0}
              role="button"
              aria-label={`${n.label}: ${n.detail}`}
              aria-pressed={isActive}
              onMouseEnter={() => setActive(n.id)}
              onFocus={() => setActive(n.id)}
              onClick={() => setActive(n.id)}
              className="cursor-pointer outline-none"
            >
              {isActive && !reduce && (
                <circle cx={n.x} cy={n.y} r="6" fill="none" stroke={color} strokeWidth="0.6" className="animate-pulse-ring origin-center" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
              )}
              <circle cx={n.x} cy={n.y} r={isActive ? 4.2 : 3.2} fill="var(--background)" stroke={color} strokeWidth={isActive ? 1.2 : 0.8} />
              <circle cx={n.x} cy={n.y} r={isActive ? 1.8 : 1.2} fill={color} />
            </g>
          )
        })}
      </svg>

      {/* Center readout */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <motion.div
          key={active}
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="surface-panel corner-marks flex w-[46%] min-w-[150px] flex-col gap-1 rounded-lg px-4 py-3 text-center"
        >
          <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
            Node {String(nodes.findIndex((n) => n.id === active) + 1).padStart(2, '0')}
          </span>
          <span className={cn('font-display text-base leading-tight font-semibold tracking-tight md:text-lg', current.tone === 'amber' ? 'text-accent' : 'text-primary')}>
            {current.label}
          </span>
          <span className="text-xs leading-snug text-muted-foreground">{current.detail}</span>
        </motion.div>
      </div>
    </motion.div>
  )
}

function Readout({ label, value, className, dot }: { label: string; value: string; className?: string; dot?: boolean }) {
  return (
    <div className={cn('absolute flex flex-col gap-0.5 font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground', className)} aria-hidden>
      <span>{label}</span>
      <span className="flex items-center gap-1.5 text-foreground">
        {dot && <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--cyan)]" />}
        {value}
      </span>
    </div>
  )
}
