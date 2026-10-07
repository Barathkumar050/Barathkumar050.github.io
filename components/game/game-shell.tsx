'use client'

import { useEffect, useRef } from 'react'
import { shopOf, useGame, type Screen } from '@/lib/game/store'
import { dateLabel, formatMoney } from '@/lib/game/sim/tick'
import { sfx } from '@/lib/game/audio'
import { cn } from '@/lib/utils'
import { CashIcon, GButton, Modal, RpIcon } from './ui'
import { AnimatedNumber } from './motion'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ChevronsRight, Crown, FastForward, Home, Pause, Play, ShoppingCart, Users, X } from 'lucide-react'
import { ShopScreen } from './screens/shop'

import { Hub } from './screens/hub'
import { Dashboard } from './screens/dashboard'
import { DesignScreen } from './screens/design'
import { ResearchScreen } from './screens/research'
import { FactoryScreen } from './screens/factory'
import { MarketScreen } from './screens/market'
import { FinanceScreen } from './screens/finance'
import { CompanyScreen } from './screens/company'
import { RacingScreen } from './screens/racing'
import { NewsScreen } from './screens/news'
import { AchievementsScreen } from './screens/achievements'
import { SettingsScreen } from './screens/settings'
import { RatingScreen } from './screens/rating'
import { ReviewsScreen } from './screens/reviews'
import { Tutorial } from './tutorial'

const SPEED_MS = { 1: 2600, 2: 1300, 3: 550 } as const

const TITLES: Record<Screen, string> = {
  home: 'Menu',
  hq: 'Headquarters',
  design: 'Design Studio',
  research: 'Research',
  factory: 'Factory',
  market: 'Market & Dealers',
  finance: 'Finance',
  company: 'Company & Staff',
  racing: 'Racing',
  news: 'News',
  achievements: 'Achievements',
  settings: 'Settings',
  rating: 'Rating',
  reviews: 'Reviews',
  shop: 'Shop',
}

export function GameShell() {
  const game = useGame((s) => s.game)!
  const screen = useGame((s) => s.screen)
  const setScreen = useGame((s) => s.setScreen)
  const designTarget = useGame((s) => s.designTarget)
  const setDesignTarget = useGame((s) => s.setDesignTarget)
  const speed = useGame((s) => s.speed)
  const setSpeed = useGame((s) => s.setSpeed)
  const tick = useGame((s) => s.tick)
  const toast = useGame((s) => s.toast)
  const showToast = useGame((s) => s.showToast)
  const resolveEvent = useGame((s) => s.resolveEvent)
  const settings = useGame((s) => s.settings)
  const prevAchievements = useRef(game.achievements.length)
  const shop = shopOf(game)

  useEffect(() => {
    if (speed === 0 || game.activeEvent) return
    const id = window.setInterval(() => {
      tick()
      sfx.month()
    }, SPEED_MS[speed])
    return () => window.clearInterval(id)
  }, [speed, game.activeEvent, tick])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => showToast(null), 2600)
    return () => window.clearTimeout(id)
  }, [toast, showToast])

  useEffect(() => {
    if (game.achievements.length > prevAchievements.current) {
      sfx.achievement()
      if (settings.haptics && typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(40)
      const latest = game.achievements[game.achievements.length - 1]
      showToast(`Achievement unlocked: ${latest.replace(/_/g, ' ')}`)
    }
    prevAchievements.current = game.achievements.length
  }, [game.achievements, settings.haptics, showToast])

  const inDesigner = screen === 'design' && !!designTarget
  const title = inDesigner ? (designTarget?.kind === 'engine' ? 'New Motor Project' : designTarget?.mode === 'facelift' ? 'Facelift Project' : designTarget?.mode === 'trim' ? 'Trim Project' : 'New Bike Project') : TITLES[screen]
  const eyebrow = inDesigner ? 'Design Studio' : screen === 'home' ? game.company.name : 'Menu'
  const goBack = () => {
    if (inDesigner) setDesignTarget(null)
    else setScreen('home')
  }
  const transitionKey = `${screen}:${designTarget ? `${designTarget.kind}-${designTarget.id ?? 'new'}-${designTarget.mode ?? ''}` : ''}`

  return (
    <div className="mx-auto flex h-dvh w-full max-w-[1400px] flex-col">
      <header className="flex shrink-0 items-center justify-between gap-2 px-3 pt-[calc(env(safe-area-inset-top)+0.5rem)] pb-2 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          {screen !== 'home' && (
            <button type="button" aria-label={inDesigner ? 'Back to design studio' : 'Back to menu'} onClick={() => { sfx.tap(); goBack() }} className="light-fill flex size-11 shrink-0 items-center justify-center rounded-md text-[#0b2d7a]">
              <ArrowLeft className="size-5" />
            </button>
          )}
          <div className="hidden min-w-0 flex-col leading-tight sm:flex">
            <span className="truncate text-[11px] font-medium tracking-wider text-foreground/60">{eyebrow}</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={title} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.2 }} className="font-heading truncate text-[17px] font-bold uppercase tracking-wide">
                {title}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {/* CCT stat strip: reputation · fans · level · YEAR · month · cash · RP */}
        <div className="flex min-w-0 items-stretch gap-1 overflow-x-auto scrollbar-none sm:gap-1.5">
          <HudStat icon={<Crown className="size-3.5 text-gold" />} label="Reputation" onClick={() => setScreen('rating')}>
            {Math.round(game.reputation)}%
          </HudStat>
          <HudStat icon={<Users className="size-3.5 text-[#ffb347]" />} label="Bikes sold" onClick={() => setScreen('market')}>
            {compact(game.lifetime.unitsSold)}
          </HudStat>
          <HudStat label="Company level" onClick={() => setScreen('hq')}>
            {game.company.level}
          </HudStat>
          <div className="relative flex shrink-0 flex-col items-center justify-center rounded-md bg-gradient-to-b from-white/20 to-white/5 px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
            <span className="font-heading text-[15px] font-bold tabular-nums leading-none">{game.year}</span>
            <span className="pointer-events-none absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center justify-center rounded-full bg-cta p-0.5 shadow">
              {speed === 0 ? <Pause className="size-2.5" /> : <Play className="size-2.5" />}
            </span>
          </div>
          <HudStat label="Month">{MONTHS[game.month - 1] ?? game.month}</HudStat>
          <HudStat icon={<CashIcon />} label={`Cash ${formatMoney(game.cash)}`} onClick={() => setScreen('finance')} className={cn(game.cash < 0 && 'text-destructive')}>
            <AnimatedNumber value={game.cash} format={compact} />
          </HudStat>
          <HudStat icon={<RpIcon className="size-3.5" />} label={`${game.researchPoints} research points`} onClick={() => setScreen('research')}>
            <AnimatedNumber value={game.researchPoints} />
          </HudStat>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button type="button" aria-label="Shop" onClick={() => { sfx.tap(); setDesignTarget(null); setScreen('shop') }} className={cn('gold-fill relative flex size-11 items-center justify-center rounded-md text-[#3a2a00]', screen === 'shop' && 'ring-2 ring-white')}>
            <ShoppingCart className="size-5" />
            {shop.gold > 0 && <span className="absolute -top-1.5 -right-1.5 rounded-full bg-[#0b2d7a] px-1.5 text-[10px] font-bold text-gold ring-1 ring-gold/60">{shop.gold}</span>}
          </button>
          <button type="button" aria-label="Home" onClick={() => { sfx.tap(); setDesignTarget(null); setScreen('home') }} className="light-fill flex size-11 items-center justify-center rounded-md text-[#0b2d7a]">
            <Home className="size-5" />
          </button>
        </div>
      </header>

      <main className="relative min-h-0 flex-1 px-3 pb-2 sm:px-5">
        <div className="glass relative h-full overflow-hidden rounded-3xl">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={transitionKey}
              initial={{ opacity: 0, scale: 0.985, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.01, y: -8 }}
              transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
              className="absolute inset-0 flex flex-col gap-4 overflow-y-auto overscroll-contain p-4 scrollbar-none sm:p-5"
            >
              {screen === 'home' && <Hub />}
              {screen === 'hq' && <Dashboard />}
              {screen === 'design' && <DesignScreen />}
              {screen === 'research' && <ResearchScreen />}
              {screen === 'factory' && <FactoryScreen />}
              {screen === 'market' && <MarketScreen />}
              {screen === 'finance' && <FinanceScreen />}
              {screen === 'company' && <CompanyScreen />}
              {screen === 'racing' && <RacingScreen />}
              {screen === 'news' && <NewsScreen />}
              {screen === 'achievements' && <AchievementsScreen />}
              {screen === 'settings' && <SettingsScreen />}
              {screen === 'rating' && <RatingScreen />}
              {screen === 'reviews' && <ReviewsScreen />}
              {screen === 'shop' && <ShopScreen />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <footer className="flex shrink-0 items-center justify-between gap-3 px-3 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-1 sm:px-5">
        <div className="glass flex h-12 min-w-0 items-center gap-3 rounded-xl px-3">
          <div className="flex flex-col leading-tight">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={dateLabel(game)} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.22 }} className="text-[15px] font-semibold tabular-nums">
                {dateLabel(game)}
              </motion.span>
            </AnimatePresence>
            <span className="relative mt-0.5 h-1 w-20 overflow-hidden rounded-full bg-black/35">
              {speed > 0 && !game.activeEvent && <motion.span key={`${game.year}-${game.month}-${speed}`} className="money-fill absolute inset-y-0 left-0" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: SPEED_MS[speed as 1 | 2 | 3] / 1000, ease: 'linear' }} />}
            </span>
          </div>
        </div>

        <div role="group" aria-label="Game speed" className="glass flex h-12 items-center gap-1 rounded-xl p-1">
          <SpeedBtn active={speed === 0} label="Pause" onClick={() => setSpeed(0)}>
            <Pause className="size-4" />
          </SpeedBtn>
          <SpeedBtn active={speed === 1} label="Normal speed" onClick={() => setSpeed(1)}>
            <Play className="size-4" />
          </SpeedBtn>
          <SpeedBtn active={speed === 2} label="Fast" onClick={() => setSpeed(2)}>
            <FastForward className="size-4" />
          </SpeedBtn>
          <SpeedBtn active={speed === 3} label="Fastest" onClick={() => setSpeed(3)}>
            <ChevronsRight className="size-4" />
          </SpeedBtn>
          <GButton size="sm" className="ml-1 h-9 rounded-lg px-3" disabled={!!game.activeEvent} onClick={tick}>
            Next month
          </GButton>
        </div>
      </footer>

      {game.activeEvent && (
        <Modal open onClose={() => {}} dismissible={false} title={game.activeEvent.title}>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground text-pretty">{game.activeEvent.body}</p>
          <div className="flex flex-col gap-2">
            {game.activeEvent.choices.map((c) => (
              <motion.button
                key={c.effectId}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  sfx.confirm()
                  resolveEvent(c.effectId)
                }}
                className="glass flex flex-col items-start gap-0.5 rounded-xl p-3 text-left hover:bg-white/15"
              >
                <span className="text-[15px] font-semibold">{c.label}</span>
                <span className="text-xs text-muted-foreground">{c.description}</span>
              </motion.button>
            ))}
          </div>
        </Modal>
      )}

      {game.tutorialStep < 6 && <Tutorial />}

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div key={toast} initial={{ opacity: 0, y: 16, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.96 }} transition={{ type: 'spring', stiffness: 420, damping: 30 }} className="glass-strong flex items-center gap-2 rounded-full bg-popover/80 px-4 py-2 text-sm font-medium shadow-xl">
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {game.cash < -250000 && (
        <Modal open onClose={() => {}} dismissible={false} title="Bankruptcy">
          <p className="mb-4 text-sm text-muted-foreground">{game.company.name} is more than $250k in the red and the bank has called in its loans. The workshop lights go out for the last time.</p>
          <p className="mb-4 text-sm">
            Final tally: {game.lifetime.unitsSold.toLocaleString()} motorcycles sold, {game.lifetime.modelsCreated} models, {game.lifetime.raceWins} race wins.
          </p>
          <GButton block onClick={() => useGame.getState().quitToMenu()}>
            <X className="size-4" /> Return to menu
          </GButton>
        </Modal>
      )}
    </div>
  )
}

const MONTHS = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.']

function compact(v: number) {
  const a = Math.abs(v)
  const sign = v < 0 ? '-' : ''
  if (a >= 1e9) return `${sign}${(a / 1e9).toFixed(1)} B`
  if (a >= 1e6) return `${sign}${(a / 1e6).toFixed(1)} M`
  if (a >= 1e4) return `${sign}${(a / 1e3).toFixed(1)} K`
  return `${sign}${Math.round(a).toLocaleString('en-US')}`
}

function HudStat({ icon, label, onClick, className, children }: { icon?: React.ReactNode; label: string; onClick?: () => void; className?: string; children: React.ReactNode }) {
  const Comp = onClick ? 'button' : 'div'
  return (
    <Comp
      type={onClick ? 'button' : undefined}
      aria-label={label}
      title={label}
      onClick={onClick ? () => { sfx.tap(); onClick() } : undefined}
      className={cn('flex h-11 shrink-0 items-center gap-1.5 rounded-md bg-gradient-to-b from-white/16 to-white/5 px-2.5 text-[13px] font-bold tabular-nums shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] sm:px-3 sm:text-[14px]', onClick && 'hover:from-white/24', className)}
    >
      {icon}
      {children}
    </Comp>
  )
}

function SpeedBtn({ active, label, onClick, children }: { active?: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={() => {
        sfx.tap()
        onClick()
      }}
      className={cn('relative flex size-9 items-center justify-center rounded-lg transition-colors', active ? 'text-primary-foreground' : 'text-foreground/70 hover:text-foreground')}
    >
      {active && <motion.span layoutId="speed-active" className="absolute inset-0 rounded-lg bg-white" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
      <span className="relative">{children}</span>
    </button>
  )
}
