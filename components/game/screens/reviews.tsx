'use client'

import { useMemo, useState } from 'react'
import { useGame } from '@/lib/game/store'
import type { BikeDesign, Review } from '@/lib/game/types'
import { CATEGORY_MAP } from '@/lib/game/data/world'
import { bikeToSpec } from '@/lib/game/spec'
import { Empty, GButton, Segmented } from '../ui'
import { BikeRender } from '../bike-sprite'
import { AnimatePresence, motion } from 'motion/react'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

type Reviewer = {
  id: 'critic' | 'rider' | 'buyer' | 'journalist'
  role: string
  name: string
  image: string
  score: (r: Review) => number
  line: (r: Review, b: BikeDesign) => string
}

const pick = <T,>(arr: T[], seed: number) => arr[Math.abs(seed) % arr.length]
const seedOf = (id: string) => id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)

const REVIEWERS: Reviewer[] = [
  {
    id: 'critic',
    role: 'Critic',
    name: 'Sean Wells',
    image: '/reviewers/critic.webp',
    score: (r) => r.overall,
    line: (r, b) => (r.overall >= 7 ? pick([`${b.name} is the benchmark in its class. Handling, finish, feel: all there. #RideOfTheYear`, `Rarely does a ${CATEGORY_MAP[b.category].name.toLowerCase()} feel this complete. Keep it up!`], seedOf(b.id)) : r.overall >= 5 ? `Competent and honest, but ${b.name} does nothing its rivals don't already do.` : `${b.name} feels a generation behind. The spec sheet writes cheques the ride can't cash.`),
  },
  {
    id: 'rider',
    role: 'User',
    name: '@twowheels',
    image: '/reviewers/rider.webp',
    score: (r) => (r.reliability * 0.6 + r.handling * 0.4),
    line: (r, b) => (r.reliability < 4.5 ? `Seriously, what are you selling?! Zero reliability. My ${b.name} died on the motorway and I had to call a tow truck.` : r.handling >= 7 ? `${b.name} changes direction like a thought. Best bike I've owned, full stop.` : `Solid daily. Nothing dramatic, nothing broken after a year. I'd buy again.`),
  },
  {
    id: 'buyer',
    role: 'Bike buyer',
    name: 'John Johnson',
    image: '/reviewers/buyer.webp',
    score: (r) => (r.value * 0.6 + r.comfort * 0.4),
    line: (r, b) => (r.value >= 7 ? `At this price ${b.name} is practically theft. Comfortable, quick enough, and my wallet still likes me.` : r.value <= 4 ? `The price tag is the hardest thing to swallow. You can get more bike for less money down the street.` : `Fair deal. ${r.comfort >= 6 ? 'Comfortable enough for weekend trips.' : 'Seat gets old after an hour though.'}`),
  },
  {
    id: 'journalist',
    role: 'Journalist',
    name: 'Dan Rich',
    image: '/reviewers/journalist.webp',
    score: (r) => (r.technology * 0.5 + r.styling * 0.5),
    line: (r, b) => (r.technology >= 7 ? `The electronics package on ${b.name} is a generation ahead. Rivals should be worried.` : r.styling >= 7 ? `Heads turn, every single time. Styling is the headline here.` : `Technologically this is yesterday's motorcycle. Styling appears to have been an afterthought.`),
  },
]

export function ReviewsScreen() {
  const game = useGame((s) => s.game)!
  const setDesignTarget = useGame((s) => s.setDesignTarget)
  const reviewed = useMemo(() => game.bikes.filter((b) => b.review).sort((a, b) => b.launchedYear - a.launchedYear), [game.bikes])
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(4)
  const bike = reviewed[Math.min(index, Math.max(0, reviewed.length - 1))]

  if (!bike || !bike.review) {
    return <Empty title="No reviews yet" body="Critics review a model the month it launches. Finish developing a bike and start production to hear what the press thinks." action={<GButton onClick={() => setDesignTarget({ kind: 'bike' })}>Start a bike project</GButton>} />
  }
  const review = bike.review
  const total = Math.round(review.overall)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          options={reviewed.slice(0, 6).map((b, i) => ({ id: String(i), label: b.name }))}
          value={String(Math.min(index, reviewed.length - 1))}
          onChange={(v) => {
            setIndex(Number(v))
            setRevealed(0)
            window.setTimeout(() => setRevealed(4), 50)
          }}
        />
        <div className="glass-strong flex h-11 items-center gap-3 rounded-xl px-4 text-[15px]">
          <span>Total Rating</span>
          <span className="flex items-center gap-1 font-semibold text-gold">
            <Star className="size-4 fill-gold" /> {total}
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid gap-3 sm:grid-cols-2">
          {REVIEWERS.map((rv, i) => {
            const score = Math.round(rv.score(review))
            const shown = i < revealed
            return (
              <article key={rv.id + bike.id} className="glass relative flex min-h-44 gap-3 overflow-hidden rounded-2xl p-3">
                <motion.img
                  src={rv.image}
                  alt={`${rv.name}, ${rv.role}`}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.12, type: 'spring', stiffness: 260, damping: 24 }}
                  className="h-40 w-28 shrink-0 self-end object-contain object-bottom drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col leading-tight">
                      <span className="text-[11px] tracking-wider text-muted-foreground uppercase">{rv.role}</span>
                      <span className="text-lg font-semibold">{rv.name}</span>
                    </div>
                    <RibbonScore score={score} delay={0.25 + i * 0.12} />
                  </div>
                  <AnimatePresence mode="wait">
                    {shown ? (
                      <motion.p key="bubble" initial={{ opacity: 0, scale: 0.9, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.12, type: 'spring', stiffness: 320, damping: 24 }} className="relative rounded-2xl rounded-bl-sm bg-white px-3 py-2.5 text-[13px] leading-snug text-primary-foreground text-pretty">
                        {rv.line(review, bike)}
                      </motion.p>
                    ) : (
                      <motion.span key="typing" className="flex h-9 w-14 items-center justify-center gap-1 rounded-2xl bg-white/90">
                        {[0, 1, 2].map((d) => (
                          <motion.span key={d} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: d * 0.2 }} className="size-1.5 rounded-full bg-primary-foreground" />
                        ))}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </article>
            )
          })}
        </div>

        <aside className="glass-inset flex flex-col gap-3 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold">{bike.name}</span>
            <span className="text-xs text-muted-foreground">{CATEGORY_MAP[bike.category].name} · {bike.launchedYear}</span>
          </div>
              <BikeRender category={bike.category} paint={bike.paint} finish={bike.finish} spec={bikeToSpec(bike, game.engines.find((e) => e.id === bike.engineId))} animateKey={bike.id} className="h-36" />
          <ul className="flex flex-col gap-1.5 text-[13px]">
            {(
              [
                ['Performance', review.performance],
                ['Handling', review.handling],
                ['Comfort', review.comfort],
                ['Reliability', review.reliability],
                ['Technology', review.technology],
                ['Styling', review.styling],
                ['Value', review.value],
              ] as const
            ).map(([k, v], i) => (
              <li key={k} className="flex items-center gap-2">
                <span className="w-24 text-muted-foreground">{k}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-black/35">
                  <motion.span initial={{ width: 0 }} animate={{ width: `${v * 10}%` }} transition={{ delay: 0.2 + i * 0.05, type: 'spring', stiffness: 160, damping: 22 }} className={cn('block h-full rounded-full', v >= 7 ? 'money-fill' : v >= 4.5 ? 'gold-fill' : 'bg-destructive')} />
                </span>
                <span className="w-7 text-right font-semibold tabular-nums">{v.toFixed(1)}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground italic">“{review.quote}”</p>
          <GButton variant="secondary" onClick={() => setDesignTarget({ kind: 'bike', id: bike.id, mode: 'facelift' })}>
            Facelift this model
          </GButton>
        </aside>
      </div>
    </div>
  )
}

function RibbonScore({ score, delay }: { score: number; delay: number }) {
  return (
    <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay, type: 'spring', stiffness: 400, damping: 18 }} className="relative flex size-11 shrink-0 items-center justify-center">
      <span aria-hidden="true" className="gold-fill absolute inset-0 rounded-full" style={{ clipPath: 'polygon(50% 0%, 80% 10%, 98% 35%, 98% 65%, 80% 90%, 50% 100%, 20% 90%, 2% 65%, 2% 35%, 20% 10%)' }} />
      <span aria-hidden="true" className="gold-fill absolute -bottom-2.5 h-4 w-3 translate-x-[-6px] rotate-12" />
      <span aria-hidden="true" className="gold-fill absolute -bottom-2.5 h-4 w-3 translate-x-[6px] -rotate-12" />
      <span className="relative text-lg font-bold text-[#3a2a00]">{score}</span>
      <span className="sr-only">Score {score} out of 10</span>
    </motion.span>
  )
}
