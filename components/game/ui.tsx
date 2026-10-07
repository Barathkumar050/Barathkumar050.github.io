'use client'

import { cn } from '@/lib/utils'
import { sfx } from '@/lib/game/audio'
import { Check, ChevronLeft, ChevronRight, FlaskConical, Info, Lock, Minus, Plus, X } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LOGOS } from '@/lib/game/data/logos'
import { useGame } from '@/lib/game/store'

/* ---------- Surfaces ---------- */

export function Panel({ children, className, title, action, inset }: { children: ReactNode; className?: string; title?: ReactNode; action?: ReactNode; inset?: boolean }) {
  return (
    <section className={cn('rounded-2xl p-4', inset ? 'glass-inset' : 'glass', className)}>
      {(title || action) && (
        <header className="mb-3 flex items-center justify-between gap-2">
          {title && <h3 className="text-[15px] font-medium text-foreground">{title}</h3>}
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

export function SectionTitle({ children, hint, className }: { children: ReactNode; hint?: string; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <h2 className="font-display text-[26px] leading-none uppercase tracking-wide text-foreground sm:text-[30px]">{children}</h2>
      {hint && <Hint text={hint} />}
    </div>
  )
}

export function Hint({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative inline-flex">
      <button type="button" aria-label="More information" onClick={() => setOpen((v) => !v)} className="inline-flex size-5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground">
        <Info className="size-4" />
      </button>
      {open && (
        <span role="tooltip" className="glass-strong absolute top-6 left-0 z-30 w-60 rounded-xl p-3 text-xs leading-relaxed text-foreground shadow-xl">
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute top-1.5 right-1.5 text-muted-foreground">
            <X className="size-3" />
          </button>
          {text}
        </span>
      )}
    </span>
  )
}

/* ---------- Buttons ---------- */

type GButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'ev' | 'cta' | 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  block?: boolean
  silent?: boolean
}

export function GButton({ className, variant = 'primary', size = 'md', block, silent, onClick, children, ...props }: GButtonProps) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      onClick={(e) => {
        if (!silent) sfx.tap()
        onClick?.(e)
      }}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold select-none outline-none transition-[filter,background-color,box-shadow] focus-visible:ring-2 focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-40',
        size === 'sm' && 'h-9 px-3 text-[13px]',
        size === 'md' && 'h-11 px-5 text-[15px]',
        size === 'lg' && 'h-13 px-7 text-base',
        variant === 'primary' && 'bg-primary text-primary-foreground shadow-[0_4px_14px_rgba(0,0,0,0.25),inset_0_-2px_0_rgba(0,0,0,0.08)] hover:brightness-95',
        variant === 'secondary' && 'glass text-foreground hover:bg-white/15',
        variant === 'ghost' && 'bg-transparent text-foreground hover:bg-white/10',
        variant === 'danger' && 'bg-destructive/20 text-destructive border border-destructive/40 hover:bg-destructive/30',
        variant === 'ev' && 'money-fill text-foreground hover:brightness-105',
        variant === 'cta' && 'cta-fill rounded-lg font-heading font-bold uppercase tracking-wide text-foreground hover:brightness-110',
        variant === 'light' && 'light-fill rounded-lg font-heading font-bold uppercase tracking-wide text-[#0b2d7a] hover:brightness-95',
        variant === 'dark' && 'panel-dark rounded-lg font-heading font-bold uppercase tracking-wide text-foreground hover:bg-white/10',
        block && 'w-full',
        className,
      )}
      {...(props as object)}
    >
      {children}
    </motion.button>
  )
}

export function IconButton({ label, onClick, children, className, active }: { label: string; onClick?: () => void; children: ReactNode; className?: string; active?: boolean }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      aria-pressed={active}
      whileTap={{ scale: 0.92 }}
      onClick={() => {
        sfx.tap()
        onClick?.()
      }}
      className={cn('flex size-11 items-center justify-center rounded-xl text-foreground transition-colors', active ? 'glass-strong' : 'glass hover:bg-white/15', className)}
    >
      {children}
    </motion.button>
  )
}

export function BackButton({ onClick, label = 'Back' }: { onClick: () => void; label?: string }) {
  return (
    <IconButton label={label} onClick={onClick} className="size-12 shrink-0">
      <ChevronLeft className="size-6" />
    </IconButton>
  )
}

/* ---------- HUD ---------- */

export function HudChip({ children, className, onClick, ariaLabel }: { children: ReactNode; className?: string; onClick?: () => void; ariaLabel?: string }) {
  const Comp = onClick ? motion.button : motion.div
  return (
    <Comp
      type={onClick ? 'button' : undefined}
      aria-label={ariaLabel}
      whileTap={onClick ? { scale: 0.96 } : undefined}
      onClick={onClick ? () => { sfx.tap(); onClick() } : undefined}
      className={cn('glass flex h-11 items-center gap-2 rounded-xl px-3 text-[15px] font-medium tabular-nums', className)}
    >
      {children}
    </Comp>
  )
}

export function CashIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn('money-fill inline-flex h-3.5 w-5 shrink-0 -rotate-12 items-center justify-center rounded-[3px]', className)}>
      <span className="size-1.5 rounded-full bg-white/70" />
    </span>
  )
}

export function RpIcon({ className }: { className?: string }) {
  return <FlaskConical aria-hidden="true" className={cn('size-4 text-[#8fd3ff]', className)} />
}

/* ---------- Data display ---------- */

export function StatBar({ label, value, max = 100, suffix, tone = 'primary', hint, compact }: { label: string; value: number; max?: number; suffix?: string; tone?: 'primary' | 'ev' | 'warning' | 'danger' | 'muted'; hint?: string; compact?: boolean }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const toneClass = { primary: 'money-fill', ev: 'money-fill', warning: 'gold-fill', danger: 'bg-destructive', muted: 'bg-white/55' }[tone]
  return (
    <div className="flex flex-col gap-1">
      <div className={cn('flex items-center justify-between', compact ? 'text-[11px]' : 'text-xs')}>
        <span className="flex items-center gap-1 text-muted-foreground">
          {label}
          {hint && <Hint text={hint} />}
        </span>
        <span className="font-medium text-foreground tabular-nums">
          {Math.round(value)}
          {suffix}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-black/30 shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]">
        <motion.div className={cn('h-full rounded-full', toneClass)} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 160, damping: 24, mass: 0.6 }} />
      </div>
    </div>
  )
}

export function Stat({ label, value, sub, tone, className }: { label: string; value: ReactNode; sub?: ReactNode; tone?: 'good' | 'bad' | 'neutral'; className?: string }) {
  return (
    <div className={cn('glass-inset flex flex-col gap-0.5 rounded-xl px-3 py-2', className)}>
      <span className="text-[11px] text-muted-foreground">{label}</span>
      <span className={cn('text-xl font-semibold leading-none tabular-nums', tone === 'good' && 'text-accent', tone === 'bad' && 'text-destructive')}>{value}</span>
      {sub && <span className="text-[11px] text-muted-foreground">{sub}</span>}
    </div>
  )
}

export function SpecRow({ label, value, className }: { label: string; value: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-end gap-2 text-[15px]', className)}>
      <span className="shrink-0 text-foreground/90">{label}</span>
      <span aria-hidden="true" className="mb-1.5 min-w-4 flex-1 border-b border-dotted border-white/35" />
      <span className="shrink-0 font-semibold tabular-nums">{value}</span>
    </div>
  )
}

export function Pill({ children, tone = 'muted', className }: { children: ReactNode; tone?: 'muted' | 'primary' | 'ev' | 'warning' | 'danger'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide',
        tone === 'muted' && 'bg-white/14 text-foreground/85',
        tone === 'primary' && 'bg-white text-primary-foreground',
        tone === 'ev' && 'money-fill text-foreground',
        tone === 'warning' && 'gold-fill text-[#3a2a00]',
        tone === 'danger' && 'bg-destructive/25 text-destructive',
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ---------- Inputs ---------- */

export function Segmented<T extends string>({ options, value, onChange, className }: { options: { id: T; label: string; disabled?: boolean; icon?: ReactNode }[]; value: T; onChange: (v: T) => void; className?: string }) {
  const id = useId()
  return (
    <div role="tablist" className={cn('flex gap-1.5 overflow-x-auto scrollbar-none', className)}>
      {options.map((o) => {
        const active = value === o.id
        return (
          <button
            key={o.id}
            role="tab"
            type="button"
            aria-selected={active}
            disabled={o.disabled}
            onClick={() => {
              sfx.tap()
              onChange(o.id)
            }}
            className={cn('relative flex h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 text-[14px] font-medium transition-colors disabled:opacity-30', active ? 'text-foreground' : 'text-foreground/70 hover:text-foreground')}
          >
            <span className={cn('absolute inset-0 rounded-xl', active ? '' : 'glass opacity-70')} />
            {active && <motion.span layoutId={`seg-${id}`} className="glass-strong absolute inset-0 rounded-xl" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            {o.icon && <span className="relative">{o.icon}</span>}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export function Stepper({ label, value, onPrev, onNext, canPrev = true, canNext = true, numeric, className }: { label: string; value: ReactNode; onPrev: () => void; onNext: () => void; canPrev?: boolean; canNext?: boolean; numeric?: boolean; className?: string }) {
  const Btn = ({ dir, disabled, onClick }: { dir: 'prev' | 'next'; disabled: boolean; onClick: () => void }) => (
    <motion.button
      type="button"
      aria-label={dir === 'prev' ? `Previous ${label}` : `Next ${label}`}
      disabled={disabled}
      whileTap={{ scale: 0.9 }}
      onClick={() => {
        sfx.tap()
        onClick()
      }}
      className="glass flex size-10 shrink-0 items-center justify-center rounded-lg text-foreground disabled:opacity-30"
    >
      {numeric ? dir === 'prev' ? <Minus className="size-4" /> : <Plus className="size-4" /> : dir === 'prev' ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
    </motion.button>
  )
  return (
    <div className={cn('glass flex flex-col gap-2 rounded-2xl p-3', className)}>
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <Btn dir="prev" disabled={!canPrev} onClick={onPrev} />
        <div className="relative flex h-10 min-w-0 flex-1 items-center justify-center overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={String(value)} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.18 }} className="truncate text-[17px] font-medium">
              {value}
            </motion.span>
          </AnimatePresence>
        </div>
        <Btn dir="next" disabled={!canNext} onClick={onNext} />
      </div>
    </div>
  )
}

export function GSlider({ label, value, min, max, step = 1, onChange, format, icon }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string; icon?: ReactNode }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <label className="glass flex flex-col gap-2 rounded-2xl p-3">
      <span className="flex items-center justify-between text-[15px]">
        <span className="flex items-center gap-2">
          {icon}
          {label}
        </span>
        <span className="font-semibold tabular-nums">{format ? format(value) : value}</span>
      </span>
      <span className="relative flex h-7 items-center">
        <span className="absolute inset-x-0 h-5 rounded-md bg-black/35 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]" />
        <motion.span className="money-fill absolute left-0 h-5 rounded-md" animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
        <motion.span className="pointer-events-none absolute top-0 h-7 w-3 rounded-sm bg-white shadow-md" animate={{ left: `calc(${pct}% - 6px)` }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
        <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
      </span>
    </label>
  )
}

export function Slider(props: Parameters<typeof GSlider>[0]) {
  return <GSlider {...props} />
}

/* ---------- Part selection (CCT part cards) ---------- */

export interface PartCardData<T extends string = string> {
  id: T
  name: string
  description?: string
  image?: string
  locked?: boolean
  lockedReason?: string
  price?: string
  meta?: string
}

export function PartCard<T extends string>({ part, selected, onSelect, size = 'md', index = 0 }: { part: PartCardData<T>; selected: boolean; onSelect: (id: T) => void; size?: 'sm' | 'md'; index?: number }) {
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={part.name}
      disabled={part.locked}
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: Math.min(index * 0.04, 0.3), type: 'spring', stiffness: 380, damping: 28 }}
      whileHover={part.locked ? undefined : { y: -3 }}
      whileTap={part.locked ? undefined : { scale: 0.96 }}
      onClick={() => {
        sfx.tap()
        onSelect(part.id)
      }}
      className={cn(
        'relative flex shrink-0 snap-start flex-col overflow-hidden rounded-2xl text-left transition-shadow',
        size === 'md' ? 'w-36 sm:w-40' : 'w-28',
        selected ? 'glass-strong ring-2 ring-white/80' : 'glass',
        part.locked && 'opacity-60',
      )}
    >
      <div className="flex h-7 items-center justify-end px-2 pt-1.5 text-[12px] font-semibold tabular-nums">
        {part.locked ? (
          <span className="flex items-center gap-1 text-foreground/80">
            <Lock className="size-3" /> {part.price ?? ''}
          </span>
        ) : part.price ? (
          <span className="flex items-center gap-1.5">
            <CashIcon /> {part.price}
          </span>
        ) : null}
      </div>
      <div className={cn('relative mx-auto flex items-center justify-center', size === 'md' ? 'h-24 w-28' : 'h-16 w-20')}>
        {part.image ? (
          <motion.img
            src={part.image}
            alt=""
            draggable={false}
            animate={selected ? { scale: [1, 1.12, 1], rotate: [0, -3, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
            className="max-h-full max-w-full object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)]"
          />
        ) : (
          <span className="text-2xl font-light text-foreground/60">{part.name[0]}</span>
        )}
      </div>
      <div className="flex flex-col gap-0.5 px-2.5 pt-1 pb-2.5">
        <span className="truncate text-[13px] font-medium">{part.name}</span>
        {part.locked && part.lockedReason ? <span className="truncate text-[11px] text-gold">{part.lockedReason}</span> : part.meta ? <span className="truncate text-[11px] text-muted-foreground">{part.meta}</span> : null}
      </div>
      <AnimatePresence>
        {selected && !part.locked && (
          <motion.span initial={{ y: -28 }} animate={{ y: 0 }} exit={{ y: -28 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }} className="money-fill absolute inset-x-0 top-0 flex h-7 items-center justify-between px-2 text-[11px] font-bold tracking-wide text-foreground">
            EQUIPPED <Check className="size-3.5" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

export function PartRow<T extends string>({ parts, value, onChange, label, size }: { parts: PartCardData<T>[]; value: T; onChange: (v: T) => void; label: string; size?: 'sm' | 'md' }) {
  return (
    <div role="radiogroup" aria-label={label} className="-mx-1 flex snap-x gap-2.5 overflow-x-auto px-1 pt-1 pb-2 scrollbar-none">
      {parts.map((p, i) => (
        <PartCard key={p.id} part={p} index={i} selected={value === p.id} onSelect={onChange} size={size} />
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
  options: { id: T; name: string; description?: string; locked?: boolean; lockedReason?: string; meta?: string; image?: string }[]
  value: T
  onChange: (v: T) => void
  cols?: 2 | 3
}) {
  return (
    <div className={cn('grid gap-2', cols === 2 ? 'grid-cols-2' : 'grid-cols-3')}>
      {options.map((o) => {
        const selected = value === o.id
        return (
          <motion.button
            key={o.id}
            type="button"
            disabled={o.locked}
            whileTap={o.locked ? undefined : { scale: 0.97 }}
            onClick={() => {
              sfx.tap()
              onChange(o.id)
            }}
            className={cn('relative flex flex-col items-start gap-0.5 rounded-xl p-2.5 text-left transition-colors', selected ? 'glass-strong ring-2 ring-white/80' : 'glass hover:bg-white/12', o.locked && 'opacity-50')}
          >
            {o.image && <img src={o.image} alt="" className="mb-1 h-12 w-full object-contain" />}
            <span className="text-[13px] font-medium">{o.name}</span>
            {o.locked && o.lockedReason ? <span className="text-[11px] text-gold">{o.lockedReason}</span> : o.description && <span className="text-[11px] leading-snug text-muted-foreground">{o.description}</span>}
            {o.meta && <span className="text-[11px] text-foreground/80">{o.meta}</span>}
          </motion.button>
        )
      })}
    </div>
  )
}

/* ---------- Icon rail (CCT left-side section switcher) ---------- */

export function IconRail<T extends string>({ items, value, onChange, label }: { items: { id: T; icon: ReactNode; label: string; done?: boolean }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} aria-orientation="vertical" className="flex shrink-0 flex-row gap-2 overflow-x-auto scrollbar-none lg:flex-col lg:overflow-visible">
      {items.map((it) => {
        const active = value === it.id
        return (
          <motion.button
            key={it.id}
            role="tab"
            type="button"
            aria-selected={active}
            aria-label={it.label}
            title={it.label}
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              sfx.tap()
              onChange(it.id)
            }}
            className={cn('relative flex size-12 shrink-0 items-center justify-center rounded-xl transition-colors', active ? 'glass-strong text-foreground' : 'glass text-foreground/70 hover:text-foreground')}
          >
            {active && <motion.span layoutId="rail-active" className="absolute -right-1 top-1/2 hidden size-2 -translate-y-1/2 rounded-full bg-white lg:block" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
            {it.done && <span className="money-fill absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full"><Check className="size-2.5" /></span>}
            {it.icon}
          </motion.button>
        )
      })}
    </div>
  )
}

/* ---------- Dialog ---------- */

export function Modal({ open, onClose, title, children, dismissible = true, wide }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; dismissible?: boolean; wide?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-navy/70 p-3 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          onClick={dismissible ? onClose : undefined}
        >
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32, mass: 0.8 }}
            onClick={(e) => e.stopPropagation()}
            className={cn('glass-strong max-h-[88vh] w-full overflow-y-auto rounded-3xl bg-popover/90 p-5 shadow-2xl', wide ? 'max-w-3xl' : 'max-w-lg')}
          >
            {(title || dismissible) && (
              <header className="mb-3 flex items-start justify-between gap-3">
                {title && <h2 className="font-display text-2xl uppercase tracking-wide">{title}</h2>}
                {dismissible && (
                  <button type="button" aria-label="Close" onClick={onClose} className="glass rounded-lg p-1.5 text-foreground/80 hover:text-foreground">
                    <X className="size-5" />
                  </button>
                )}
              </header>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="dashed-stage flex flex-col items-center gap-3 rounded-2xl p-8 text-center">
      <p className="text-lg font-medium">{title}</p>
      <p className="max-w-xs text-sm text-muted-foreground text-pretty">{body}</p>
      {action}
    </div>
  )
}

/* ---------- Brand ---------- */

export function Logo({ shape, color, secondary = '#0f1419', initial = 'M', size = 40, className }: { shape: number; color: string; secondary?: string; initial?: string; size?: number; className?: string }) {
  const def = LOGOS[shape % LOGOS.length]
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      {def.render(color, secondary, (initial || 'M').toUpperCase())}
    </svg>
  )
}

export function CompanyLogo({ size = 40, className }: { size?: number; className?: string }) {
  const company = useGame((s) => s.game?.company)
  if (!company) return null
  return <Logo shape={company.logoShape} color={company.logoColor} secondary={company.logoSecondary} initial={company.name[0]} size={size} className={className} />
}
