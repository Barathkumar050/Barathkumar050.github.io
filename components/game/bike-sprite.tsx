'use client'

import { CATEGORY_MAP } from '@/lib/game/data/world'
import type { BikeCategory, Finish } from '@/lib/game/types'
import { cn } from '@/lib/utils'

/**
 * 2D bike render. The generated art is neutral silver on a flat #141a22 background.
 * We tint the paint with a masked colour layer (screen blend keeps the shading),
 * which gives the player real-time colour feedback without a dozen asset variants.
 */
export function BikeSprite({
  category,
  paint,
  accent,
  finish = 'gloss',
  className,
  size = 'md',
}: {
  category: BikeCategory
  paint: string
  accent?: string
  finish?: Finish
  className?: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const img = CATEGORY_MAP[category].image
  const h = size === 'sm' ? 'h-20' : size === 'md' ? 'h-40' : 'h-56'
  return (
    <div className={cn('relative w-full overflow-hidden rounded-xl bg-[#141a22]', h, className)}>
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 85%, ${paint}33 0%, transparent 60%)`,
        }}
      />
      {/* base art */}
      <img src={img} alt={`${CATEGORY_MAP[category].name} motorcycle`} className="absolute inset-0 h-full w-full object-contain" draggable={false} />
      {/* paint tint: masked to the bike silhouette using the image itself as the mask */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundColor: paint,
          opacity: finish === 'matte' ? 0.55 : finish === 'metallic' ? 0.5 : 0.6,
          mixBlendMode: 'color',
          WebkitMaskImage: `url(${img})`,
          maskImage: `url(${img})`,
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
        }}
      />
      {finish === 'metallic' && (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.18) 50%, transparent 65%)',
            WebkitMaskImage: `url(${img})`,
            maskImage: `url(${img})`,
            WebkitMaskSize: 'contain',
            maskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
            maskPosition: 'center',
          }}
        />
      )}
      {accent && (
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-1/2 h-1 w-1/2 -translate-x-1/2 rounded-full"
          style={{ backgroundColor: accent, opacity: 0.9 }}
        />
      )}
    </div>
  )
}
