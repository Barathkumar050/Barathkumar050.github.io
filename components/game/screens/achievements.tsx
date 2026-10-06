'use client'

import { useGame } from '@/lib/game/store'
import { ACHIEVEMENTS } from '@/lib/game/data/achievements'
import { SectionTitle, Stat } from '../ui'
import { cn } from '@/lib/utils'
import { Trophy, Lock } from 'lucide-react'

export function AchievementsScreen() {
  const game = useGame((s) => s.game)!
  const unlocked = new Set(game.achievements)
  const sorted = [...ACHIEVEMENTS].sort((a, b) => Number(unlocked.has(b.id)) - Number(unlocked.has(a.id)))

  return (
    <>
      <SectionTitle>Achievements</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Unlocked" value={`${unlocked.size}/${ACHIEVEMENTS.length}`} />
        <Stat label="Awards won" value={game.lifetime.awards} />
      </div>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {sorted.map((a) => {
          const done = unlocked.has(a.id)
          return (
            <li key={a.id} className={cn('flex items-center gap-3 rounded-xl border p-3', done ? 'border-primary/40 bg-primary/5' : 'border-border bg-card opacity-70')}>
              <div className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg', done ? 'bg-primary text-primary-foreground' : 'bg-surface text-muted-foreground')}>{done ? <Trophy className="size-5" /> : <Lock className="size-4" />}</div>
              <div className="flex min-w-0 flex-col">
                <span className="font-heading text-base font-bold uppercase leading-tight">{a.name}</span>
                <span className="text-xs text-muted-foreground">{a.description}</span>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
