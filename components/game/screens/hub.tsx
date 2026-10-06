'use client'

import { useGame, type Screen } from '@/lib/game/store'
import { formatMoney, monthlySalaries } from '@/lib/game/sim/tick'
import { COMPANY_LEVELS } from '@/lib/game/data/world'
import { CATEGORY_MAP } from '@/lib/game/data/world'
import { bikeToSpec } from '@/lib/game/spec'
import { BikeRender } from '../bike-sprite'
import { CompanyLogo, Pill } from '../ui'
import { motion } from 'motion/react'
import { BarChart3, Building2, Factory, Flag, FlaskConical, Landmark, MessageSquareQuote, Newspaper, Settings, Store, Trophy, Users, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tile = { id: Screen; label: string; sub?: string; icon: typeof Wrench; art?: string; big?: boolean }

export function Hub() {
  const game = useGame((s) => s.game)!
  const setScreen = useGame((s) => s.setScreen)
  const setDesignTarget = useGame((s) => s.setDesignTarget)
  const last = game.history[game.history.length - 1]
  const level = COMPANY_LEVELS[game.company.level - 1]
  const burn = monthlySalaries(game) + game.factory.upkeep
  const flagship = [...game.bikes.filter((b) => b.status === 'production')].sort((a, b) => b.lastMonthSales - a.lastMonthSales)[0] ?? game.bikes.find((b) => b.status === 'developing') ?? game.bikes[0]
  const developing = game.engines.filter((e) => e.status === 'developing').length + game.bikes.filter((b) => b.status === 'developing').length
  const reviewed = game.bikes.filter((b) => b.review).length

  const tiles: Tile[] = [
    { id: 'design', label: 'New Bike Project', sub: `${game.bikes.filter((b) => b.status !== 'retired').length}/${level.slots} models · ${game.engines.length} engines`, icon: Wrench, art: '/parts/engines/v.webp', big: true },
    { id: 'research', label: 'Research', sub: game.researchQueue ? `${game.researchQueue.monthsLeft} mo left` : `${game.researchPoints} RP ready`, icon: FlaskConical, art: '/parts/internals/block.webp' },
    { id: 'factory', label: 'Factory', sub: `${game.factory.lines.length} lines · ${game.factory.workers} workers`, icon: Factory, art: '/parts/wheels/alloy.webp' },
    { id: 'market', label: 'Market', sub: last ? `${last.unitsSold.toLocaleString()} sold last month` : 'Dealers & pricing', icon: Store, art: '/parts/fairings/full.webp' },
    { id: 'rating', label: 'Rating', sub: `${(game.competitors.filter((c) => c.alive).length + 1)} companies`, icon: BarChart3 },
    { id: 'reviews', label: 'Reviews', sub: reviewed ? `${reviewed} models reviewed` : 'Critics are waiting', icon: MessageSquareQuote },
    { id: 'finance', label: 'Finance', sub: last ? `${last.profit >= 0 ? '+' : ''}${formatMoney(last.profit)} last month` : `−${formatMoney(burn)}/mo`, icon: Landmark },
    { id: 'company', label: 'Company & Staff', sub: `${game.staff.engineers + game.staff.designers + game.staff.marketers} staff`, icon: Users },
    { id: 'racing', label: 'Racing', sub: game.races.length ? `${game.races.length} entries` : 'Enter a series', icon: Flag },
    { id: 'hq', label: 'Headquarters', sub: level.name, icon: Building2 },
    { id: 'news', label: 'News', sub: game.news[0]?.text.slice(0, 32) ?? 'Quiet month', icon: Newspaper },
    { id: 'achievements', label: 'Achievements', sub: `${game.achievements.length} unlocked`, icon: Trophy },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6">
      <section aria-label="Company overview" className="glass-inset relative flex min-h-56 flex-col justify-between overflow-hidden rounded-2xl p-4 lg:order-2 lg:min-h-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <CompanyLogo size={44} />
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-semibold">{game.company.name}</span>
              <span className="text-xs text-muted-foreground">{level.name} · founded {game.company.founded}</span>
            </div>
          </div>
          <Pill tone={last && last.profit >= 0 ? 'ev' : 'danger'}>{last ? `${last.profit >= 0 ? '+' : ''}${formatMoney(last.profit)}` : 'Month 1'}</Pill>
        </div>
        <div className="relative my-2 flex flex-1 items-center justify-center">
          {flagship ? (
            <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 24 }} className="w-full max-w-md">
              <BikeRender category={flagship.category} paint={flagship.paint} finish={flagship.finish} spec={bikeToSpec(flagship, game.engines.find((e) => e.id === flagship.engineId))} animateKey={flagship.id} className="h-40 sm:h-48" />
            </motion.div>
          ) : (
            <motion.button type="button" onClick={() => setDesignTarget({ kind: 'engine' })} whileTap={{ scale: 0.97 }} className="dashed-stage flex h-40 w-full max-w-md flex-col items-center justify-center gap-2 rounded-2xl text-center">
              <img src="/parts/internals/piston.webp" alt="" className="h-16 animate-float drop-shadow-xl" />
              <span className="text-sm text-foreground/80">Start with an engine, then wrap it in a bike.</span>
            </motion.button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Mini label="Reputation" value={Math.round(game.reputation).toString()} />
          <Mini label="In development" value={String(developing)} />
          <Mini label="Market share" value={`${((last?.marketShare ?? 0) * 100).toFixed(1)}%`} />
        </div>
        {flagship && <span className="pointer-events-none absolute right-4 bottom-20 text-[11px] text-foreground/60">{flagship.name} · {CATEGORY_MAP[flagship.category].name}</span>}
      </section>

      <motion.nav aria-label="Game sections" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035 } } }} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:order-1">
        {tiles.map((t) => (
          <motion.button
            key={t.id}
            type="button"
            variants={{ hidden: { opacity: 0, y: 16, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 360, damping: 26 } } }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setScreen(t.id)}
            className={cn('glass relative flex flex-col justify-between overflow-hidden rounded-2xl p-3.5 text-left transition-colors hover:bg-white/14', t.big ? 'col-span-2 min-h-36 sm:col-span-3 sm:min-h-32' : 'min-h-28')}
          >
            <t.icon className="size-6 text-foreground/90" />
            <div className="flex flex-col gap-0.5">
              <span className={cn('font-display leading-tight tracking-wide', t.big ? 'text-2xl' : 'text-[17px]')}>{t.label}</span>
              {t.sub && <span className="truncate text-[12px] text-muted-foreground">{t.sub}</span>}
            </div>
            {t.art && <img src={t.art} alt="" className={cn('pointer-events-none absolute right-2 object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.45)]', t.big ? 'top-1/2 h-32 -translate-y-1/2 sm:right-6' : 'top-2 h-16 opacity-90')} />}
          </motion.button>
        ))}
      </motion.nav>
    </div>
  )
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass flex flex-col rounded-xl px-2 py-1.5">
      <span className="text-base font-semibold tabular-nums">{value}</span>
      <span className="text-[10px] text-muted-foreground">{label}</span>
    </div>
  )
}
