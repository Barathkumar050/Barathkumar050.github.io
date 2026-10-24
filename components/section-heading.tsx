import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

type SectionHeadingProps = {
  index: string
  label: string
  title: ReactNode
  description?: string
  action?: ReactNode
  className?: string
}

export function SectionHeading({ index, label, title, description, action, className }: SectionHeadingProps) {
  return (
    <div className={cn('flex flex-col gap-6 md:flex-row md:items-end md:justify-between', className)}>
      <div className="flex max-w-2xl flex-col gap-4">
        <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
          <span className="text-primary">{index}</span>
          <span className="h-px w-8 bg-border" aria-hidden />
          {label}
        </p>
        <h2 className="font-display text-3xl font-semibold tracking-tight text-balance md:text-5xl">{title}</h2>
        {description && <p className="text-pretty leading-relaxed text-muted-foreground md:text-lg">{description}</p>}
      </div>
      {action}
    </div>
  )
}
