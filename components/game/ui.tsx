'use client'

import { cn } from '@/lib/utils'
import { sfx } from '@/lib/game/audio'
import { Info, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export function Panel({ children, className, title, action }: { children: ReactNode; className?: string; title?: ReactNode; action?: ReactNode }) {
  return (
    <section className={cn('rounded-xl border border-border bg-card p-4', className)}>
      {(title || action) && (
        <header className="mb-3 flex items-center justify-between gap-2">
          {title && <h3 className="font-heading text-base font-bold tracking-wide uppercase text-foreground">{title}</h3>}
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="flex items-center gap-2">
      <h2 className="font-heading text-2xl font-bold uppercase tracking-wide text-foreground">{children}</h2>
      {hint && <Hint text={hint} />}
    </div>
  )
}

export function Hint({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label="More information"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
      >
        <Info className="size-4" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute top-6 left-0 z-30 w-60 rounded-lg border border-border bg-popover p-3 text-xs leading-relaxed text-popover-foreground shadow-xl"
        >
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute top-1.5 right-1.5 text-muted-foreground">
            <X className="size-3" />
          </button>
          {text}
        </span>
      )}
    </span>
  )
}

type GButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'ev'
  size?: 'sm' | 'md' | 'lg'
  block?: boolean
  silent?: boolean
}

export function GButton({ className, variant = 'primary', size = 'md', block, silent, onClick, children, ...props }: GButtonProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        if (!silent) sfx.tap()
        onClick?.(e)
      }}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-heading font-bold tracking-wide uppercase transition-all select-none active:translate-y-px disabled:pointer-events-none disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring/60 outline-none',
        size === 'sm' && 'h-9 px-3 text-sm',
        size === 'md' && 'h-11 px-4 text-base',
        size === 'lg' && 'h-13 px-6 text-lg',
        variant === 'primary' && 'bg-primary text-primary-foreground shadow-[0_4px_0_0_#b94a0d] hover:brightness-110 active:shadow-none',
        variant === 'secondary' && 'bg-secondary text-secondary-foreground border border-border hover:bg-steel',
        variant === 'ghost' && 'bg-transparent text-foreground hover:bg-muted',
        variant === 'danger' && 'bg-destructive/15 text-destructive border border-destructive/30 hover:bg-destructive/25',
        variant === 'ev' && 'bg-accent text-accent-foreground shadow-[0_4px_0_0_#15907a] hover:brightness-110 active:shadow-none',
        block && 'w-full',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function StatBar({ label, value, max = 100, suffix, tone = 'primary', hint }: { label: string; value: number; max?: number; suffix?: string; tone?: 'primary' | 'ev' | 'warning' | 'danger' | 'muted'; hint?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const toneClass = {
    primary: 'bg-primary',
    ev: 'bg-accent',
    warning: 'bg-warning',
    danger: 'bg-destructive',
    muted: 'bg-muted-foreground',
  }[tone]
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1 text-muted-foreground">
          {label}
          {hint && <Hint text={hint} />}
        </span>
        <span className="font-mono text-foreground tabular-nums">
          {Math.round(value)}
          {suffix}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-steel">
        <div className={cn('h-full rounded-full transition-all duration-500', toneClass)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function Stat({ label, value, sub, tone, className }: { label: string; value: ReactNode; sub?: ReactNode; tone?: 'good' | 'bad' | 'neutral'; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-0.5 rounded-lg bg-surface px-3 py-2', className)}>
      <span className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className={cn('font-heading text-xl font-bold tabular-nums leading-none', tone === 'good' && 'text-accent', tone === 'bad' && 'text-destructive')}>{value}</span>
      {sub && <span className="text-xs text-muted-foreground">{sub}</span>}
    </div>
  )
}

export function Pill({ children, tone = 'muted', className }: { children: ReactNode; tone?: 'muted' | 'primary' | 'ev' | 'warning' | 'danger'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider',
        tone === 'muted' && 'bg-steel text-muted-foreground',
        tone === 'primary' && 'bg-primary/15 text-primary',
        tone === 'ev' && 'bg-accent/15 text-accent',
        tone === 'warning' && 'bg-warning/15 text-warning',
        tone === 'danger' && 'bg-destructive/15 text-destructive',
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Segmented<T extends string>({ options, value, onChange, className }: { options: { id: T; label: string; disabled?: boolean }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="tablist" className={cn('flex gap-1 overflow-x-auto rounded-lg bg-surface p-1 scrollbar-none', className)}>
      {options.map((o) => (
        <button
          key={o.id}
          role="tab"
          type="button"
          aria-selected={value === o.id}
          disabled={o.disabled}
          onClick={() => {
            sfx.tap()
            onChange(o.id)
          }}
          className={cn(
            'shrink-0 rounded-md px-3 py-1.5 font-heading text-sm font-semibold uppercase tracking-wide transition-colors disabled:opacity-30',
            value === o.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function OptionGrid<T extends string>({
  options,
  value,
  onChange,
  cols = 2,
}: {
  options: { id: T; name: string; description?: string; locked?: boolean; lockedReason?: string; meta?: string }[]
  value: T
  onChange: (v: T) => void
  cols?: 2 | 3
}) {
  return (
    <div className={cn('grid gap-2', cols === 2 ? 'grid-cols-2' : 'grid-cols-3')}>
      {options.map((o) => {
        const selected = value === o.id
        return (
          <button
            key={o.id}
            type="button"
            disabled={o.locked}
            onClick={() => {
              sfx.tap()
              onChange(o.id)
            }}
            className={cn(
              'flex flex-col items-start gap-0.5 rounded-lg border p-2.5 text-left transition-colors',
              selected ? 'border-primary bg-primary/10' : 'border-border bg-surface hover:border-muted-foreground/40',
              o.locked && 'opacity-40',
            )}
          >
            <span className="font-heading text-sm font-bold uppercase tracking-wide">{o.name}</span>
            {o.locked && o.lockedReason ? (
              <span className="text-[11px] text-warning">{o.lockedReason}</span>
            ) : (
              o.description && <span className="text-[11px] leading-snug text-muted-foreground">{o.description}</span>
            )}
            {o.meta && <span className="font-mono text-[11px] text-foreground/80">{o.meta}</span>}
          </button>
        )
      })}
    </div>
  )
}

export function Slider({ label, value, min, max, step = 1, onChange, format }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        <span className="font-mono text-foreground tabular-nums">{format ? format(value) : value}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-6 w-full" />
    </label>
  )
}

export function Modal({ open, onClose, title, children, dismissible = true }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; dismissible?: boolean }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true">
      <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-popover p-5 shadow-2xl">
        {(title || dismissible) && (
          <header className="mb-3 flex items-start justify-between gap-3">
            {title && <h2 className="font-heading text-2xl font-bold uppercase tracking-wide">{title}</h2>}
            {dismissible && (
              <button type="button" aria-label="Close" onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
                <X className="size-5" />
              </button>
            )}
          </header>
        )}
        {children}
      </div>
    </div>
  )
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border p-8 text-center">
      <p className="font-heading text-lg font-bold uppercase tracking-wide">{title}</p>
      <p className="max-w-xs text-sm text-muted-foreground text-pretty">{body}</p>
      {action}
    </div>
  )
}

export function Logo({ shape, color, size = 40, className }: { shape: number; color: string; size?: number; className?: string }) {
  const shapes = [
    <polygon key="0" points="50,6 94,50 50,94 6,50" />,
    <circle key="1" cx="50" cy="50" r="42" />,
    <polygon key="2" points="50,8 92,30 92,70 50,92 8,70 8,30" />,
    <path key="3" d="M12 70 L50 10 L88 70 Z" />,
    <rect key="4" x="12" y="12" width="76" height="76" rx="18" />,
    <path key="5" d="M50 8 C 80 8, 92 40, 92 50 C 92 80, 60 92, 50 92 C 20 92, 8 60, 8 50 C 8 20, 20 8, 50 8 Z M50 30 A20 20 0 1 0 50 70 A20 20 0 1 0 50 30" fillRule="evenodd" />,
  ]
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <g fill={color}>{shapes[shape % shapes.length]}</g>
      <circle cx="50" cy="50" r="12" fill="#0f1419" />
    </svg>
  )
}
