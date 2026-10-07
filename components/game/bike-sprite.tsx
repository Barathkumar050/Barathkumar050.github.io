'use client'

import { CATEGORY_MAP } from '@/lib/game/data/world'
import type { BikeCategory, Finish } from '@/lib/game/types'
import type { BikeSpec } from '@/lib/game/spec'
import { cn } from '@/lib/utils'
import { motion } from 'motion/react'
import { Bike2D } from './design/bike-2d'

/**
 * The bike renders are pre-rendered with red bodywork and neutral grey/chrome/black mechanicals.
 * Hue rotation only moves saturated pixels, so rotating from red recolours the bodywork while the
 * frame, tyres and engine stay neutral: one asset per category, any paint colour at runtime.
 */
const BASE = { h: 0, s: 0.86, l: 0.46 }

function hexToHsl(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
  else if (max === g) h = ((b - r) / d + 2) / 6
  else h = ((r - g) / d + 4) / 6
  return { h: h * 360, s, l }
}

export function paintFilter(paint: string, finish: Finish = 'gloss') {
  const { h, s, l } = hexToHsl(paint)
  const sat = Math.max(0, Math.min(1.6, s / BASE.s))
  const bright = Math.max(0.7, Math.min(1.45, 0.55 + l / BASE.l / 1.1))
  const contrast = finish === 'matte' ? 0.92 : finish === 'metallic' ? 1.08 : 1
  return `hue-rotate(${Math.round(h - BASE.h)}deg) saturate(${sat.toFixed(2)}) brightness(${bright.toFixed(2)}) contrast(${contrast})`
}

export function bikeImage(category: BikeCategory) {
  return CATEGORY_MAP[category].image
}

export function BikeRender({
  category,
  paint,
  finish = 'gloss',
  spec,
  stage,
  className,
  animateKey,
  shadow = true,
}: {
  category: BikeCategory
  paint: string
  finish?: Finish
  /** When provided, draws the exact parts of this bike instead of the generic category artwork. */
  spec?: BikeSpec
  stage?: number
  className?: string
  animateKey?: string | number
  shadow?: boolean
}) {
  if (spec) {
    return (
      <div className={cn('relative flex w-full items-center justify-center', className)}>
        <motion.div
          key={animateKey ?? spec.category}
          initial={{ opacity: 0, x: 48, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 26 }}
          className="relative h-full w-full"
        >
          <Bike2D spec={spec} stage={stage} animate={false} />
        </motion.div>
      </div>
    )
  }
  return (
    <div className={cn('relative flex w-full items-center justify-center', className)}>
      {shadow && <span aria-hidden="true" className="absolute bottom-[6%] left-1/2 h-[10%] w-[78%] -translate-x-1/2 rounded-[100%] bg-black/45 blur-md" />}
      <motion.img
        key={animateKey ?? category}
        src={bikeImage(category)}
        alt={`${CATEGORY_MAP[category].name} motorcycle`}
        draggable={false}
        initial={{ opacity: 0, x: 48, scale: 0.96 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 26 }}
        style={{ filter: paintFilter(paint, finish) }}
        className="relative max-h-full max-w-full object-contain"
      />
    </div>
  )
}

/** Compact framed render used in lists and cards. */
export function BikeSprite({ category, paint, finish = 'gloss', spec, className, size = 'md' }: { category: BikeCategory; paint: string; accent?: string; finish?: Finish; spec?: BikeSpec; className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const h = size === 'sm' ? 'h-24' : size === 'md' ? 'h-40' : 'h-56'
  return (
    <div className={cn('glass-inset relative w-full overflow-hidden rounded-xl p-2', h, className)}>
      <BikeRender category={category} paint={paint} finish={finish} spec={spec} className="h-full" />
    </div>
  )
}
