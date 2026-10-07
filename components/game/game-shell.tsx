'use client'

import { useEffect, useRef } from 'react'
import { useGame, type Screen } from '@/lib/game/store'
import { dateLabel, formatMoney } from '@/lib/game/sim/tick'
import { sfx } from '@/lib/game/audio'
import { cn } from '@/lib/utils'
import { BackButton, CashIcon, GButton, HudChip, Modal, RpIcon } from './ui'
import { AnimatedNumber } from './motion'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronsRight, FastForward, Pause, Play, Plus, X } from 'lucide-react'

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
      <header className="flex shrink-0 items-center justify-between gap-3 px-3 pt-[calc(env(safe-area-inset-top)+0.5rem)] pb-2 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          {screen !== 'home' && <BackButton onClick={goBack} label={inDesigner ? 'Back to design studio' : 'Back to menu'} />}
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-[11px] font-medium tracking-wider text-foreground/60 uppercase">{screen !== 'home' && <span aria-hidden="true">‹ </span>}{eyebrow}</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={title} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.2 }} className="font-display truncate text-2xl uppercase tracking-wide sm:text-[26px]">
                {title}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <HudChip onClick={() => setScreen('research')} ariaLabel={`${game.researchPoints} research points`}>
            <RpIcon />
            <AnimatedNumber value={game.researchPoints} />
          </HudChip>
          <HudChip onClick={() => setScreen('finance')} ariaLabel={`Cash ${formatMoney(game.cash)}`} className={cn(game.cash < 0 && 'text-destructive')}>
            <CashIcon />
            <AnimatedNumber value={game.cash} format={(v) => Math.round(v).toLocaleString('en-US').replace(/,/g, ' ')} />
            <span className="ml-1 flex size-6 items-center justify-center rounded-md text-gold">
              <Plus className="size-4" />
            </span>
          </HudChip>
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
