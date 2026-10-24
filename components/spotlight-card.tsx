'use client'

import { useCallback, type ReactNode, type MouseEvent } from 'react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { cn } from '@/lib/utils'

export type Accent = 'p1' | 'p2'

type SpotlightCardProps = {
  children: ReactNode
  className?: string
  accent?: Accent
  /** Light 3D tilt that follows the pointer. Off for reduced motion. */
  tilt?: boolean
}

export function SpotlightCard({ children, className, accent = 'p1', tilt = true }: SpotlightCardProps) {
  const reduce = useReducedMotion()
  const tilting = tilt && !reduce

  const onMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      const el = e.currentTarget
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      el.style.setProperty('--mx', `${x}px`)
      el.style.setProperty('--my', `${y}px`)
      if (tilting) {
        const px = x / r.width - 0.5
        const py = y / r.height - 0.5
        el.style.setProperty('--rx', `${(-py * 4).toFixed(2)}deg`)
        el.style.setProperty('--ry', `${(px * 5).toFixed(2)}deg`)
      }
    },
    [tilting],
  )

  const onLeave = useCallback((e: MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg')
    e.currentTarget.style.setProperty('--ry', '0deg')
  }, [])

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ ['--spot' as string]: accent === 'p2' ? 'var(--p2)' : 'var(--p1)' }}
      className={cn('spotlight-card ink-card ink-card-hover', className)}
    >
      {children}
    </div>
  )
}
