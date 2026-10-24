import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

type SectionHeadingProps = {
  index: string
  label: string
  title: ReactNode
  description?: string
  action?: ReactNode
  className?: string
  tone?: 'p1' | 'p2'
}

export function SectionHeading({ index, label, title, description, action, className, tone = 'p1' }: SectionHeadingProps) {
  return (
    <div className={cn('flex flex-col gap-6 md:flex-row md:items-end md:justify-between', className)}>
      <div className="flex max-w-2xl flex-col gap-5">
        <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
          <span
            className={cn(
              'flex size-7 items-center justify-center rounded-md border-2 border-ink font-bold tracking-normal',
              tone === 'p2' ? 'bg-p2 text-p2-foreground' : 'bg-p1 text-p1-foreground',
            )}
          >
            {index}
          </span>
          <span className="h-0.5 w-8 bg-ink" aria-hidden />
          {label}
        </p>
        <h2 className="font-display text-4xl leading-[0.98] font-bold tracking-[-0.03em] text-balance md:text-6xl">{title}</h2>
        {description && <p className="text-pretty leading-relaxed text-muted-foreground md:text-lg">{description}</p>}
      </div>
      {action}
    </div>
  )
}
