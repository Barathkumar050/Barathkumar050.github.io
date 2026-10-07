'use client'

import { type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, ChevronLeft, ChevronRight, Info, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { sfx } from '@/lib/game/audio'
import { paintFilter } from '../bike-sprite'
import { CashIcon } from '../ui'
import type { BikeCategory, Finish } from '@/lib/game/types'

/* ------------------------------------------------------------------ */
/* Scene backgrounds                                                   */
/* ------------------------------------------------------------------ */

export type SceneKind = 'showroom' | 'warehouse' | 'paintshop' | 'blueprint' | 'production' | 'office'

const SCENE_BG: Record<SceneKind, string> = {
  showroom: '/art/showroom.webp',
  warehouse: '/art/warehouse.webp',
  paintshop: '/art/paintshop.webp',
  blueprint: '/art/blueprint-bg.webp',
  production: '/art/production.webp',
  office: '/art/office.webp',
}

/**
 * Full-bleed CCT scene. The background is a painted room (showroom, assembly hall,
 * paint booth, blueprint grid, conveyor) with a soft vignette so HUD text stays legible.
 */
export function Scene({ kind, children, className, dim = 0.25 }: { kind: SceneKind; children?: ReactNode; className?: string; dim?: number }) {
  return (
    <div className={cn('relative overflow-hidden', className)}>
      <AnimatePresence initial={false}>
        <motion.div
          key={kind}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${SCENE_BG[kind]})`, backgroundPosition: kind === 'office' ? 'center' : 'center 70%' }}
        />
      </AnimatePresence>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(180deg, rgba(5,14,36,${0.55 + dim}) 0%, rgba(5,14,36,${dim * 0.4}) 30%, rgba(5,14,36,${dim * 0.3}) 70%, rgba(5,14,36,${0.5 + dim}) 100%)` }} />
      {kind === 'blueprint' && <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(40,120,255,0.35),transparent_65%)]" />}
      <div className="relative h-full w-full">{children}</div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Bike stage render                                                   */
/* ------------------------------------------------------------------ */

export type BikeStageKind = 'chassis' | 'primer' | 'painted'

export function bikeStageSrc(category: BikeCategory, stage: BikeStageKind) {
  if (stage === 'painted') return `/bikes/${category}.webp`
  return `/bikes/stages/${category}-${stage}.webp`
}

/**
 * The pre-rendered bike on the stage floor. `stage` picks the bare chassis, the
 * white-primer body or the finished painted bike; jack stands appear whenever the
 * bike is still being built, exactly like the CCT body-selection scenes.
 */
export function BikeStage({
  category,
  stage,
  paint = '#c8102e',
  finish = 'gloss',
  stands,
  swapKey,
  className,
  label,
}: {
  category: BikeCategory
  stage: BikeStageKind
  paint?: string
  finish?: Finish
  stands?: boolean
  swapKey?: string
  className?: string
  /** Big ghosted caption behind the bike ("Classic body"). */
  label?: string
}) {
  const key = `${category}-${stage}-${swapKey ?? ''}`
  return (
    <div className={cn('relative flex h-full w-full items-end justify-center', className)}>
      {label && (
        <span aria-hidden="true" className="font-display pointer-events-none absolute top-[14%] left-1/2 -translate-x-1/2 text-[clamp(2rem,6vw,4.5rem)] whitespace-nowrap uppercase tracking-wide text-white/90 drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)]">
          {label}
        </span>
      )}
      <div className="relative flex h-full w-[min(92%,60rem)] items-end justify-center pb-[8%]">
        <span aria-hidden="true" className="absolute bottom-[6%] left-1/2 h-[7%] w-[70%] -translate-x-1/2 rounded-[100%] bg-black/55 blur-md" />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img
            key={key}
            src={bikeStageSrc(category, stage)}
            alt={`${category} motorcycle ${stage === 'chassis' ? 'rolling chassis' : stage === 'primer' ? 'in primer' : ''}`}
            draggable={false}
            initial={{ opacity: 0, y: -26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            style={stage === 'painted' ? { filter: paintFilter(paint, finish) } : undefined}
            className="relative z-[2] max-h-[86%] max-w-full object-contain object-bottom drop-shadow-[0_14px_20px_rgba(0,0,0,0.45)]"
          />
        </AnimatePresence>
        {stands && (
          <>
            <img src="/art/jackstand.webp" alt="" aria-hidden="true" className="pointer-events-none absolute bottom-[3%] left-[19%] z-[3] h-[22%] object-contain drop-shadow-lg" />
            <img src="/art/jackstand.webp" alt="" aria-hidden="true" className="pointer-events-none absolute right-[19%] bottom-[3%] z-[3] h-[22%] object-contain drop-shadow-lg" />
          </>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* CCT top step tabs                                                   */
/* ------------------------------------------------------------------ */

export function StepTabs<T extends string>({ steps, value, reached, onChange, className }: { steps: { id: T; label: string }[]; value: T; reached: number; onChange: (id: T) => void; className?: string }) {
  const idx = steps.findIndex((s) => s.id === value)
  return (
    <div role="tablist" aria-label="Design steps" className={cn('flex items-end justify-center gap-1 overflow-x-auto scrollbar-none', className)}>
      {steps.map((s, i) => {
        const active = i === idx
        const done = i < reached || (i < idx && i <= reached)
        const far = Math.abs(i - idx)
        return (
          <button
            key={s.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => {
              sfx.swipe()
              onChange(s.id)
            }}
            className={cn(
              'relative flex shrink-0 flex-col items-center gap-1 px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider transition-all sm:text-[12px]',
              active ? 'text-foreground' : done ? 'text-cta' : 'text-foreground/40',
              far > 2 && 'hidden lg:flex',
              far > 1 && !active && 'opacity-60',
            )}
          >
            <span className={cn('flex size-5 items-center justify-center rounded-full border text-[10px]', active ? 'border-white bg-white text-[#0b2d7a]' : done ? 'border-cta bg-cta text-white' : 'border-white/30')}>{done ? <Check className="size-3" /> : i + 1}</span>
            <span className="whitespace-nowrap">{s.label}</span>
            <span className={cn('absolute inset-x-1 bottom-0 h-0.5 rounded-full', active ? 'bg-white' : done ? 'bg-cta' : 'bg-white/15')} />
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Cost price badge                                                    */
/* ------------------------------------------------------------------ */

export function CostPrice({ label = 'Cost price', value, sub, className }: { label?: string; value: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center gap-0.5 rounded-md bg-gradient-to-b from-black/35 to-black/15 px-6 py-1.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]', className)}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground/75">{label}</span>
      <span className="flex items-center gap-1.5 font-heading text-lg font-bold tabular-nums leading-none">
        <CashIcon /> {value}
      </span>
      {sub && <span className="text-[11px] text-foreground/70">{sub}</span>}
      <span aria-hidden="true" className="mt-1 h-px w-full bg-gradient-to-r from-transparent via-white/40 to-transparent" />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* CCT option card (right column stepper with sketch and n/m)          */
/* ------------------------------------------------------------------ */

export function OptionCard({
  label,
  value,
  index,
  total,
  image,
  locked,
  lockedReason,
  price,
  onPrev,
  onNext,
  hint,
  className,
}: {
  label: string
  value: string
  index: number
  total: number
  image?: string
  locked?: boolean
  lockedReason?: string
  price?: string
  onPrev: () => void
  onNext: () => void
  hint?: string
  className?: string
}) {
  return (
    <div className={cn('panel-dark relative flex items-center gap-3 rounded-lg p-3', className)}>
      {hint && (
        <span className="absolute -top-2 -right-1 flex size-5 items-center justify-center rounded-sm bg-cta text-white" title={hint} aria-label={hint}>
          <Info className="size-3" />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-col leading-tight">
          <span className="text-[12px] text-foreground/75">{label}</span>
          <span className={cn('truncate text-[15px] font-bold uppercase tracking-wide', locked && 'text-gold')}>{locked ? (lockedReason ?? 'Locked') : value}</span>
        </div>
        <div className="flex items-center gap-2">
          <ArrowBtn dir="prev" disabled={index <= 0} onClick={onPrev} label={label} />
          <span className="min-w-8 text-center text-[13px] font-bold tabular-nums">
            {index + 1}/{total}
          </span>
          <ArrowBtn dir="next" disabled={index >= total - 1} onClick={onNext} label={label} />
          {price && !locked && (
            <span className="ml-auto flex items-center gap-1 text-[12px] font-semibold tabular-nums">
              <CashIcon className="h-3 w-4" /> {price}
            </span>
          )}
        </div>
      </div>
      <div className="relative flex size-20 shrink-0 items-center justify-center sm:size-24">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={value} initial={{ opacity: 0, scale: 0.8, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: 'spring', stiffness: 380, damping: 24 }} className="flex items-center justify-center">
            {image ? <img src={image} alt="" draggable={false} className="max-h-20 max-w-20 object-contain opacity-90 drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)] sm:max-h-24 sm:max-w-24" style={{ filter: locked ? 'grayscale(1) brightness(0.6)' : 'brightness(1.1) contrast(0.95)' }} /> : <span className="font-display text-3xl text-white/40">{value[0]}</span>}
          </motion.div>
        </AnimatePresence>
        {locked && <Lock className="absolute size-5 text-gold" />}
      </div>
    </div>
  )
}

function ArrowBtn({ dir, disabled, onClick, label }: { dir: 'prev' | 'next'; disabled: boolean; onClick: () => void; label: string }) {
  return (
    <motion.button
      type="button"
      aria-label={dir === 'prev' ? `Previous ${label}` : `Next ${label}`}
      disabled={disabled}
      whileTap={{ scale: 0.9 }}
      onClick={() => {
        sfx.equip()
        onClick()
      }}
      className="flex h-8 w-9 items-center justify-center rounded-sm border border-white/25 bg-gradient-to-b from-white/22 to-white/8 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] disabled:opacity-25"
    >
      {dir === 'prev' ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
    </motion.button>
  )
}

/** Large pager arrows that sit at the edges of the stage (body selection "1/8 SEDAN"). */
export function StageArrow({ dir, onClick, disabled, className }: { dir: 'prev' | 'next'; onClick: () => void; disabled?: boolean; className?: string }) {
  return (
    <motion.button
      type="button"
      aria-label={dir === 'prev' ? 'Previous' : 'Next'}
      disabled={disabled}
      whileTap={{ scale: 0.9 }}
      onClick={() => {
        sfx.swipe()
        onClick()
      }}
      className={cn('light-fill flex h-12 w-14 items-center justify-center rounded-md text-[#0b2d7a] disabled:opacity-30', className)}
    >
      {dir === 'prev' ? <ChevronLeft className="size-6" /> : <ChevronRight className="size-6" />}
    </motion.button>
  )
}

/* ------------------------------------------------------------------ */
/* Spec rows (left "SPECIFICATIONS" column)                             */
/* ------------------------------------------------------------------ */

export function SpecRows({ title = 'Specifications', rows, className }: { title?: string; rows: { icon: ReactNode; label: string; value: ReactNode; unit?: string; delta?: number; invert?: boolean }[]; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="light-fill flex h-10 items-center justify-center rounded-md text-[13px] font-bold uppercase tracking-widest text-[#0b2d7a]">{title}</div>
      {rows.map((r) => {
        const good = r.delta === undefined ? undefined : r.invert ? r.delta < 0 : r.delta > 0
        return (
          <div key={r.label} className="flex items-center gap-2">
            <div className="panel-dark flex h-11 min-w-0 flex-1 items-center gap-3 rounded-md px-3">
              <span className="flex size-6 shrink-0 items-center justify-center text-foreground/80">{r.icon}</span>
              <span className="min-w-0 flex-1 truncate text-[13px] text-foreground/85">{r.label}</span>
              <span className="flex items-baseline gap-1 text-[15px] font-bold tabular-nums">
                {r.value}
                {r.unit && <span className="text-[10px] font-semibold uppercase text-foreground/60">{r.unit}</span>}
              </span>
            </div>
            <AnimatePresence>
              {r.delta !== undefined && r.delta !== 0 && (
                <motion.span key={`${r.label}-${r.delta}`} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className={cn('flex h-7 min-w-11 items-center justify-center rounded-md px-1.5 text-[12px] font-bold tabular-nums text-white shadow-md', good ? 'money-fill' : 'bg-destructive')}>
                  {r.delta > 0 ? '+' : ''}
                  {r.delta}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Range bar ("BODY CAPACITY 4.3 L ━━━━ 4.7 L")                         */
/* ------------------------------------------------------------------ */

export function RangeBar({ label, value, max, min = 0, format = (v: number) => String(Math.round(v)), icon, tone = 'light', className }: { label: string; value: number; max: number; min?: number; format?: (v: number) => string; icon?: ReactNode; tone?: 'light' | 'danger'; className?: string }) {
  const pct = Math.max(0, Math.min(100, ((value - min) / Math.max(1, max - min)) * 100))
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span className="flex items-center justify-center gap-1.5 text-[12px] font-bold uppercase tracking-wider">
        {icon}
        {label}
      </span>
      <div className="flex items-center gap-2 text-[12px] font-semibold tabular-nums">
        <span>{format(value)}</span>
        <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-black/40">
          <motion.span className={cn('absolute inset-y-0 left-0 rounded-full', tone === 'danger' ? 'bg-destructive' : 'bg-white')} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 200, damping: 28 }} />
        </span>
        <span>{format(max)}</span>
      </div>
    </div>
  )
}
