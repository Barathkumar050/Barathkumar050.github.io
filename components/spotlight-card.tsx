'use client'

import { useCallback, type ReactNode, type MouseEvent } from 'react'
import { cn } from '@/lib/utils'

type SpotlightCardProps = {
  children: ReactNode
  className?: string
  accent?: 'cyan' | 'amber'
}

export function SpotlightCard({ children, className, accent = 'cyan' }: SpotlightCardProps) {
  const onMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }, [])

  return (
    <div
      onMouseMove={onMove}
      style={{ ['--spot' as string]: accent === 'amber' ? 'var(--amber)' : 'var(--cyan)' }}
      className={cn('spotlight-card surface-panel rounded-xl', className)}
    >
      {children}
    </div>
  )
}
