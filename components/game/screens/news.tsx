'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game/store'
import { MONTH_NAMES } from '@/lib/game/sim/tick'
import type { NewsItem } from '@/lib/game/types'
import { Empty, SectionTitle, Segmented } from '../ui'
import { cn } from '@/lib/utils'

const KIND_LABEL: Record<NewsItem['kind'], string> = {
  info: 'Company',
  good: 'Good news',
  bad: 'Bad news',
  competitor: 'Rivals',
  award: 'Award',
  race: 'Racing',
  regulation: 'Regulation',
}

export function NewsScreen() {
  const game = useGame((s) => s.game)!
  const [filter, setFilter] = useState<'all' | 'company' | 'competitor' | 'race' | 'regulation'>('all')
  const items = game.news.filter((n) => {
    if (filter === 'all') return true
    if (filter === 'company') return n.kind === 'info' || n.kind === 'good' || n.kind === 'bad' || n.kind === 'award'
    return n.kind === filter
  })

  return (
    <>
      <SectionTitle>News & Events</SectionTitle>
      <Segmented
        options={[
          { id: 'all', label: 'All' },
          { id: 'company', label: 'Company' },
          { id: 'competitor', label: 'Rivals' },
          { id: 'race', label: 'Racing' },
          { id: 'regulation', label: 'Regulation' },
        ]}
        value={filter}
        onChange={setFilter}
      />
      {items.length === 0 ? (
        <Empty title="Quiet month" body="Nothing in this category yet." />
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((n) => (
            <li key={n.id} className="flex gap-3 rounded-xl border border-border bg-card p-3">
              <div className="flex w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-surface py-1 font-heading leading-none">
                <span className="text-xs uppercase text-muted-foreground">{MONTH_NAMES[n.month - 1]}</span>
                <span className="text-base font-bold">{n.year}</span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className={cn('text-[11px] font-semibold uppercase tracking-wider', n.kind === 'bad' ? 'text-destructive' : n.kind === 'good' || n.kind === 'award' ? 'text-accent' : n.kind === 'regulation' ? 'text-warning' : 'text-muted-foreground')}>{KIND_LABEL[n.kind]}</span>
                <p className="text-sm leading-snug text-pretty">{n.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
