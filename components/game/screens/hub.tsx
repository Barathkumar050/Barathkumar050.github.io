'use client'

import { shopOf, useGame, type Screen } from '@/lib/game/store'
import { formatMoney } from '@/lib/game/sim/tick'
import { COMPANY_LEVELS, CATEGORY_MAP } from '@/lib/game/data/world'
import { AD_BONUS_GOLD } from '@/lib/game/data/shop'
import { sfx } from '@/lib/game/audio'
import { CashIcon, CompanyLogo } from '../ui'
import { Scene } from '../design/scene'
import { AnimatedNumber } from '../motion'
import { motion } from 'motion/react'
import { BarChart3, Bike, Building2, Factory, Flag, FlaskConical, Info, Landmark, MessageSquareQuote, Newspaper, PlayCircle, Settings, Store, Trophy, UserPlus, Wrench, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tile = { id: Screen; label: string; icon: LucideIcon; badge?: string; design?: boolean }

export function Hub() {
  const game = useGame((s) => s.game)!
  const setScreen = useGame((s) => s.setScreen)
  const setDesignTarget = useGame((s) => s.setDesignTarget)
  const claimAdBonus = useGame((s) => s.claimAdBonus)
  const showToast = useGame((s) => s.showToast)
  const shop = shopOf(game)
  const last = game.history[game.history.length - 1]
  const level = COMPANY_LEVELS[game.company.level - 1]
  const developing = game.bikes.find((b) => b.status === 'developing') ?? null
  const devEngine = game.engines.find((e) => e.status === 'developing') ?? null
  const flagship = [...game.bikes.filter((b) => b.status === 'production')].sort((a, b) => b.lastMonthSales - a.lastMonthSales)[0]
  const bonusReady = shop.lastBonusMonth !== game.year * 12 + game.month
  const progress = developing ? 1 - developing.devMonthsLeft / Math.max(1, developing.stats.devMonths) : devEngine ? 1 - devEngine.devMonthsLeft / Math.max(1, devEngine.stats.devMonths) : 0

  const tiles: Tile[] = [
    { id: 'research', label: 'Research', icon: FlaskConical, badge: game.researchQueue ? `${game.researchQueue.monthsLeft} mo` : `${game.researchPoints} RP` },
    { id: 'rating', label: 'Rating', icon: BarChart3 },
    { id: 'design', label: 'New bike', icon: Bike, badge: `${game.bikes.filter((b) => b.status !== 'retired').length}/${level.slots}`, design: true },
    { id: 'racing', label: 'Racing', icon: Flag },
    { id: 'company', label: 'Employees', icon: UserPlus, badge: String(game.staff.engineers + game.staff.designers + game.staff.marketers) },
    { id: 'factory', label: 'Factory', icon: Factory, badge: `${game.factory.lines.length} lines` },
    { id: 'market', label: 'Market', icon: Store },
    { id: 'finance', label: 'Finance', icon: Landmark },
    { id: 'hq', label: 'Headquarters', icon: Building2 },
    { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
    { id: 'news', label: 'News', icon: Newspaper, badge: game.news.length ? String(Math.min(9, game.news.length)) : undefined },
    { id: 'achievements', label: 'Awards', icon: Trophy },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  const bonus = () => {
    if (!bonusReady) {
      sfx.error()
      showToast('Bonus already claimed this month.')
      return
    }
    const err = claimAdBonus()
    if (err) {
      sfx.error()
      showToast(err)
      return
    }
    sfx.cash()
    showToast(`+${AD_BONUS_GOLD} gold and a cash bonus from ${shop.adsFree ? 'your sponsors' : 'the ad break'}`)
  }

  return (
    <Scene kind="office" dim={0.05} className="-m-4 flex min-h-full flex-col sm:-m-5 lg:h-[calc(100%+2.5rem)] lg:min-h-0">
      <div className="relative flex min-h-0 flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
        {/* top-left: company + production progress */}
        <div className="flex flex-col gap-3 lg:max-w-xs">
          <div className="flex items-center gap-3">
            <CompanyLogo size={40} />
            <div className="flex flex-col leading-tight">
              <span className="font-heading text-[15px] font-bold">{game.company.name}</span>
              <span className="text-[11px] text-foreground/70">
                {level.name} · est. {game.company.founded}
              </span>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={bonus}
            disabled={!bonusReady}
            className={cn('flex flex-col items-start gap-1 rounded-md border px-4 py-2.5 text-left shadow-lg', bonusReady ? 'border-gold/70 bg-gradient-to-r from-[#3a2a00]/85 to-[#2a1f00]/70' : 'border-white/15 bg-black/40 opacity-70')}
          >
            <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-gold">
              <PlayCircle className="size-4" /> {shop.adsFree ? 'Sponsor bonus' : 'Bonus for watching ads'}
            </span>
            <span className="flex items-center gap-2 font-heading text-2xl font-bold tabular-nums">
              <CashIcon /> {formatMoney(Math.round(25_000 + game.company.level * 15_000))}
              <span className="text-[12px] font-semibold text-gold">+{AD_BONUS_GOLD} gold</span>
            </span>
            {!bonusReady && <span className="text-[11px] text-foreground/60">Claimed · back next month</span>}
          </motion.button>

          <div className="panel-dark flex flex-col gap-2 rounded-md p-4">
            <div className="flex items-end justify-between gap-3">
              <span className="font-display text-4xl leading-none tabular-nums">
                <AnimatedNumber value={Math.round(progress * 100)} />%
              </span>
              <span className="text-right text-[12px] text-foreground/80">{developing ? 'Prototype in development…' : devEngine ? 'Engine on the dyno…' : flagship ? 'Production line running' : 'No project yet'}</span>
            </div>
            <span className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <motion.span className="absolute inset-y-0 left-0 rounded-full bg-white" animate={{ width: `${Math.round(progress * 100)}%` }} transition={{ type: 'spring', stiffness: 160, damping: 26 }} />
            </span>
            <span className="text-[13px] font-semibold">{developing?.name ?? devEngine?.name ?? flagship?.name ?? 'Start with an engine'}</span>
            <div className="flex items-center justify-between text-[12px]">
              <span className="flex items-center gap-1 text-foreground/80">
                <span className="text-[#c99bff]">◆</span> {Math.round(game.reputation)}%
              </span>
              <span className="flex items-center gap-1.5">
                Production quality <span className="flex size-4 items-center justify-center rounded-sm bg-cta text-white"><Info className="size-3" /></span>
              </span>
            </div>
          </div>
        </div>

        {/* right: sales */}
        <div className="panel-dark flex flex-col gap-1 rounded-md p-4 lg:absolute lg:top-5 lg:right-5 lg:w-60">
          <span className="text-center text-[12px] font-bold uppercase tracking-widest">Sales</span>
          <span className="font-display text-3xl leading-none tabular-nums">{last ? last.unitsSold.toLocaleString() : 0}</span>
          <span className="text-[11px] text-foreground/70">bikes sold last month</span>
          <div className="mt-1 flex items-center justify-between text-[12px]">
            <span className="text-foreground/70">Profit</span>
            <span className={cn('font-bold tabular-nums', last && last.profit < 0 ? 'text-destructive' : 'text-accent')}>{last ? `${last.profit >= 0 ? '+' : ''}${formatMoney(last.profit)}` : '—'}</span>
          </div>
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-foreground/70">Market share</span>
            <span className="font-bold tabular-nums">{((last?.marketShare ?? 0) * 100).toFixed(1)}%</span>
          </div>
          {flagship && (
            <span className="mt-1 truncate text-[11px] text-foreground/60">
              Best seller: {flagship.name} · {CATEGORY_MAP[flagship.category].name}
            </span>
          )}
        </div>

        {/* bottom: navigation */}
        <motion.nav aria-label="Game sections" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.03 } } }} className="flex gap-2 overflow-x-auto pb-1 scrollbar-none lg:flex-wrap">
          {tiles.map((t) => (
            <motion.button
              key={t.id}
              type="button"
              aria-label={t.label}
              variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                sfx.tap()
                if (t.design) setDesignTarget(game.engines.length === 0 ? { kind: 'engine' } : null)
                setScreen(t.id)
              }}
              className="panel-dark relative flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-md hover:bg-white/10"
            >
              <t.icon className={cn('size-6', t.design ? 'text-cta' : 'text-foreground/90')} />
              <span className="text-[10px] font-semibold uppercase tracking-wide">{t.label}</span>
              {t.badge && <span className="absolute -top-1.5 -right-1.5 rounded-full bg-cta px-1.5 py-0.5 text-[9px] font-bold text-white">{t.badge}</span>}
            </motion.button>
          ))}
        </motion.nav>
      </div>
    </Scene>
  )
}
