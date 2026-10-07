import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { PartOption } from '@/lib/game/data/parts'

export function Section({ id, number, title, lede, children }: { id: string; number: string; title: string; lede?: string; children: ReactNode }) {
  return (
    <section id={id} className="gdd-section scroll-mt-24 border-t border-border pt-10 pb-14 first:border-t-0">
      <header className="mb-8 flex flex-col gap-3">
        <span className="font-mono text-xs tracking-[0.3em] text-muted-foreground uppercase">Section {number}</span>
        <h2 className="font-display text-4xl leading-none tracking-tight text-balance sm:text-5xl">{title}</h2>
        {lede ? <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground text-pretty">{lede}</p> : null}
      </header>
      <div className="flex flex-col gap-10">{children}</div>
    </section>
  )
}

export function Sub({ id, title, children, intro }: { id?: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <div id={id} className="gdd-sub flex scroll-mt-24 flex-col gap-4">
      <h3 className="font-display text-2xl tracking-tight">{title}</h3>
      {intro ? <p className="max-w-3xl leading-relaxed text-muted-foreground text-pretty">{intro}</p> : null}
      {children}
    </div>
  )
}

export function P({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('max-w-3xl leading-relaxed text-pretty', className)}>{children}</p>
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex max-w-3xl list-disc flex-col gap-2 pl-5 leading-relaxed marker:text-accent">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  )
}

export function Callout({ title, children, tone = 'info' }: { title: string; children: ReactNode; tone?: 'info' | 'warn' | 'design' }) {
  const tones = {
    info: 'border-accent/40 bg-accent/5',
    warn: 'border-warning/60 bg-warning/10',
    design: 'border-primary/30 bg-primary/5',
  }
  return (
    <aside className={cn('break-inside-avoid rounded-lg border p-5', tones[tone])}>
      <p className="mb-1 font-mono text-xs tracking-widest uppercase">{title}</p>
      <div className="text-sm leading-relaxed text-pretty">{children}</div>
    </aside>
  )
}

export function Formula({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="break-inside-avoid rounded-lg border border-border bg-card p-4">
      <p className="mb-2 font-mono text-[11px] tracking-widest text-muted-foreground uppercase">{label}</p>
      <pre className="overflow-x-auto font-mono text-[13px] leading-relaxed whitespace-pre-wrap">{children}</pre>
    </div>
  )
}

export function Figure({ src, alt, caption, className, ratio = 'aspect-[16/9]' }: { src: string; alt: string; caption?: string; className?: string; ratio?: string }) {
  return (
    <figure className={cn('break-inside-avoid flex flex-col gap-2', className)}>
      <div className={cn('overflow-hidden rounded-lg border border-border bg-muted', ratio)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
      </div>
      {caption ? <figcaption className="text-xs leading-relaxed text-muted-foreground">{caption}</figcaption> : null}
    </figure>
  )
}

export function Table({ head, rows, caption, dense }: { head: ReactNode[]; rows: ReactNode[][]; caption?: string; dense?: boolean }) {
  return (
    <div className="break-inside-avoid overflow-x-auto rounded-lg border border-border">
      <table className={cn('w-full border-collapse text-left', dense ? 'text-xs' : 'text-sm')}>
        {caption ? <caption className="bg-muted px-3 py-2 text-left font-mono text-[11px] tracking-widest text-muted-foreground uppercase">{caption}</caption> : null}
        <thead className="bg-muted/60">
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className="border-b border-border px-3 py-2 font-semibold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="odd:bg-background even:bg-card">
              {r.map((c, j) => (
                <td key={j} className="border-b border-border/60 px-3 py-2 align-top">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="break-inside-avoid rounded-lg border border-border bg-card p-4">
      <p className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 font-display text-2xl">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{children}</div>
}

export const MOD_LABELS: Record<string, string> = {
  handling: 'Handling',
  comfort: 'Comfort',
  reliability: 'Reliability',
  braking: 'Braking',
  style: 'Style',
  tech: 'Tech',
  safety: 'Safety',
  drag: 'Cd',
  power: 'Power',
  economy: 'Economy',
  smoothness: 'Smoothness',
  stiffness: 'Stiffness',
}

export function fmtMods(mods?: PartOption['mods']) {
  if (!mods) return '—'
  return Object.entries(mods)
    .map(([k, v]) => {
      if (k === 'drag' || k === 'stiffness') return `${MOD_LABELS[k]} ${v}`
      if (k === 'power' || k === 'economy') return `${MOD_LABELS[k]} ${v > 0 ? '+' : ''}${Math.round(v * 100)}%`
      return `${MOD_LABELS[k]} ${v > 0 ? '+' : ''}${v}`
    })
    .join(' · ')
}

export function money(v: number) {
  const abs = Math.abs(v)
  const sign = v < 0 ? '-' : ''
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(abs % 1e6 === 0 ? 0 : 2)}M`
  if (abs >= 1e3) return `${sign}$${Math.round(abs / 1e3).toLocaleString()}k`
  return `${sign}$${Math.round(abs).toLocaleString()}`
}

/** Catalogue card grid used for every parts family: image, name, cost, weight, modifiers, unlock. */
export function PartGrid({ parts, imageFor, techName, cols = 3 }: { parts: PartOption[]; imageFor: (p: PartOption) => string | null; techName: (id?: string) => string | null; cols?: 2 | 3 | 4 }) {
  const colClass = { 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' }[cols]
  return (
    <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2', colClass)}>
      {parts.map((p) => {
        const img = imageFor(p)
        const unlock = p.tech ? techName(p.tech) : null
        return (
          <article key={p.id} className="break-inside-avoid flex flex-col overflow-hidden rounded-lg border border-border bg-card">
            {img ? (
              <div className="aspect-[4/3] bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={`${p.name} game asset`} className="h-full w-full object-cover" loading="lazy" />
              </div>
            ) : null}
            <div className="flex flex-1 flex-col gap-2 p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="font-semibold">{p.name}</h4>
                <span className="font-mono text-[11px] text-muted-foreground">{p.id}</span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{p.description}</p>
              <dl className="mt-auto grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                <dt className="text-muted-foreground">Unit cost</dt>
                <dd className="font-mono">{p.cost === 0 ? 'base' : `+$${p.cost.toLocaleString()}`}</dd>
                <dt className="text-muted-foreground">Weight</dt>
                <dd className="font-mono">{p.weight === 0 ? 'base' : `${p.weight > 0 ? '+' : ''}${p.weight} kg`}</dd>
                <dt className="text-muted-foreground">Modifiers</dt>
                <dd className="col-span-1">{fmtMods(p.mods)}</dd>
                <dt className="text-muted-foreground">Unlock</dt>
                <dd>{unlock ? `Research: ${unlock}` : p.year ? `Year ${p.year}` : 'Available from start'}</dd>
              </dl>
            </div>
          </article>
        )
      })}
    </div>
  )
}

/** Tiny inline chart for a [year, value] curve. Pure SVG, data-only. */
export function CurveChart({ curve, max, label }: { curve: [number, number][]; max: number; label: string }) {
  const x0 = curve[0][0]
  const x1 = curve[curve.length - 1][0]
  const w = 240
  const h = 64
  const pts = curve.map(([y, v]) => `${(((y - x0) / (x1 - x0)) * (w - 8) + 4).toFixed(1)},${(h - 6 - (v / max) * (h - 12)).toFixed(1)}`)
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="h-16 w-full text-accent">
      <polyline points={pts.join(' ')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      {curve.map(([y, v], i) => (
        <g key={i}>
          <circle cx={pts[i].split(',')[0]} cy={pts[i].split(',')[1]} r="2.5" fill="currentColor" />
          <text x={pts[i].split(',')[0]} y={h - 0.5} textAnchor="middle" fontSize="7" className="fill-muted-foreground">
            {y}
          </text>
          <text x={pts[i].split(',')[0]} y={Number(pts[i].split(',')[1]) - 5} textAnchor="middle" fontSize="7" className="fill-foreground">
            {Math.round(v * 100)}%
          </text>
        </g>
      ))}
    </svg>
  )
}
