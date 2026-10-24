import { Asterisk } from 'lucide-react'

const items = [
  'Systems design',
  'Core loops',
  'Puzzle chains',
  'Economy tuning',
  'Game design docs',
  'Unity',
  'Unreal Engine 5',
  'HTML5 builds',
  'Playtesting',
  'Live-ops',
  'FTUE',
  'Level flow',
]

export function Marquee() {
  return (
    <div className="marquee-group relative overflow-hidden border-y-2 border-ink bg-p1 py-3 text-p1-foreground" aria-label="Skills ticker">
      <div className="animate-marquee flex w-max">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
            {items.map((t) => (
              <li key={`${copy}-${t}`} className="flex items-center gap-6 pr-6 font-display text-sm font-bold tracking-tight uppercase md:text-base">
                {t}
                <Asterisk className="size-4" strokeWidth={2.5} aria-hidden />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
