import { Star } from 'lucide-react'
import { CountUp } from '@/components/count-up'
import { cn } from '@/lib/utils'
import type { Project } from '@/lib/portfolio-data'

type Store = NonNullable<Project['store']>

export function StoreStats({ store, accent }: { store: Store; accent: Project['accent'] }) {
  const accentText = accent === 'p2' ? 'text-p2' : 'text-p1'
  const cells = [
    { label: 'Rating', value: store.rating, star: true },
    { label: 'Reviews', value: store.reviews },
    { label: 'Downloads', value: store.downloads },
  ]

  return (
    <div className="flex flex-col gap-2">
      <dl className="flex w-fit overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-[4px_4px_0_var(--ink)]">
        {cells.map((c, i) => (
          <div key={c.label} className={cn('flex flex-col gap-0.5 px-4 py-3 sm:px-5', i > 0 && 'border-l-2 border-ink')}>
            <dd className={cn('order-1 flex items-center gap-1.5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl', accentText)}>
              <CountUp value={c.value} />
              {c.star && <Star className="size-5 fill-current" aria-hidden />}
            </dd>
            <dt className="order-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{c.label}</dt>
          </div>
        ))}
      </dl>
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Live on Google Play</p>
    </div>
  )
}

export function StoreStatsInline({ store, accent }: { store: Store; accent: Project['accent'] }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-foreground">
      <span className="inline-flex items-center gap-1">
        <Star className={cn('size-3.5 fill-current', accent === 'p2' ? 'text-p2' : 'text-p1')} aria-hidden />
        <span className="sr-only">Rated </span>
        {store.rating}
      </span>
      <span aria-hidden className="text-muted-foreground">
        ·
      </span>
      <span>{store.reviews} reviews</span>
      <span aria-hidden className="text-muted-foreground">
        ·
      </span>
      <span>{store.downloads} downloads</span>
    </p>
  )
}
