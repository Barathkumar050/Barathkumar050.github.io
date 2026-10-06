'use client'

import { useEffect, useRef, useState } from 'react'
import { useGame, type Screen } from '@/lib/game/store'
import { dateLabel, formatMoney, monthlySalaries } from '@/lib/game/sim/tick'
import { COMPANY_LEVELS } from '@/lib/game/data/world'
import { sfx } from '@/lib/game/audio'
import { cn } from '@/lib/utils'
import { CompanyLogo, GButton, Modal } from './ui'
import { AnimatedNumber } from './motion'
import { AnimatePresence, motion } from 'motion/react'
import { Home, Wrench, FlaskConical, Factory, Store, Landmark, Users, Flag, Newspaper, Trophy, Settings, Pause, Play, FastForward, ChevronsRight, Menu, X } from 'lucide-react'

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
import { Tutorial } from './tutorial'

const PRIMARY_NAV: { id: Screen; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'HQ', icon: Home },
  { id: 'design', label: 'Design', icon: Wrench },
  { id: 'research', label: 'R&D', icon: FlaskConical },
  { id: 'factory', label: 'Factory', icon: Factory },
  { id: 'market', label: 'Market', icon: Store },
]

const MORE_NAV: { id: Screen; label: string; icon: typeof Home }[] = [
  { id: 'finance', label: 'Finance', icon: Landmark },
  { id: 'company', label: 'Company & Staff', icon: Users },
  { id: 'racing', label: 'Racing', icon: Flag },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
]

const SPEED_MS = { 1: 2600, 2: 1300, 3: 550 } as const

export function GameShell() {
  const game = useGame((s) => s.game)!
  const screen = useGame((s) => s.screen)
  const setScreen = useGame((s) => s.setScreen)
  const speed = useGame((s) => s.speed)
  const setSpeed = useGame((s) => s.setSpeed)
  const tick = useGame((s) => s.tick)
  const toast = useGame((s) => s.toast)
  const showToast = useGame((s) => s.showToast)
  const resolveEvent = useGame((s) => s.resolveEvent)
  const settings = useGame((s) => s.settings)
  const [moreOpen, setMoreOpen] = useState(false)
  const prevAchievements = useRef(game.achievements.length)
  const prevScreen = useRef<Screen>(screen)
  const direction = useRef(1)
  if (prevScreen.current !== screen) {
    const order = [...PRIMARY_NAV, ...MORE_NAV].map((n) => n.id)
    direction.current = order.indexOf(screen) >= order.indexOf(prevScreen.current) ? 1 : -1
    prevScreen.current = screen
  }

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

  const lastMonth = game.history[game.history.length - 1]
  const burn = monthlySalaries(game) + game.factory.upkeep
  const level = COMPANY_LEVELS[game.company.level - 1]
  const inMore = MORE_NAV.some((n) => n.id === screen)

  return (
    <div className="mx-auto flex h-dvh w-full max-w-3xl flex-col bg-background lg:max-w-5xl lg:border-x lg:border-border">
      <header className="flex shrink-0 flex-col gap-2 border-b border-border bg-card/80 px-4 pt-[calc(env(safe-area-inset-top)+0.5rem)] pb-2 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <CompanyLogo size={32} />
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="truncate font-heading text-base font-bold uppercase">{game.company.name}</span>
              <span className="truncate text-[11px] text-muted-foreground">{level.name}</span>
            </div>
          </div>
          <div className="flex flex-col items-end leading-tight">
            <AnimatedNumber value={game.cash} format={formatMoney} className={cn('font-heading text-xl font-bold tabular-nums', game.cash < 0 ? 'text-destructive' : 'text-foreground')} />
            <span className={cn('text-[11px] tabular-nums', lastMonth && lastMonth.profit >= 0 ? 'text-accent' : 'text-muted-foreground')}>
              {lastMonth ? (lastMonth.profit >= 0 ? '+' : '') + formatMoney(lastMonth.profit) + ' last mo' : `−${formatMoney(burn)}/mo`}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={dateLabel(game)} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.22 }} className="font-heading text-lg font-bold uppercase tracking-wide tabular-nums">
                {dateLabel(game)}
              </motion.span>
            </AnimatePresence>
            <span className="relative h-0.5 w-24 overflow-hidden rounded-full bg-steel">
              {speed > 0 && !game.activeEvent && <motion.span key={`${game.year}-${game.month}-${speed}`} className="absolute inset-y-0 left-0 bg-primary" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: SPEED_MS[speed as 1 | 2 | 3] / 1000, ease: 'linear' }} />}
            </span>
          </div>
          <div role="group" aria-label="Game speed" className="flex items-center gap-1 rounded-lg bg-surface p-1">
            {speed === 0 ? (
              <SpeedBtn active label="Paused" onClick={() => setSpeed(1)}>
                <Pause className="size-4" />
              </SpeedBtn>
            ) : (
              <SpeedBtn label="Pause" onClick={() => setSpeed(0)}>
                <Pause className="size-4" />
              </SpeedBtn>
            )}
            <SpeedBtn active={speed === 1} label="Normal speed" onClick={() => setSpeed(1)}>
              <Play className="size-4" />
            </SpeedBtn>
            <SpeedBtn active={speed === 2} label="Fast" onClick={() => setSpeed(2)}>
              <FastForward className="size-4" />
            </SpeedBtn>
            <SpeedBtn active={speed === 3} label="Fastest" onClick={() => setSpeed(3)}>
              <ChevronsRight className="size-4" />
            </SpeedBtn>
            <button
              type="button"
              onClick={() => {
                sfx.tap()
                tick()
              }}
              disabled={!!game.activeEvent}
              className="ml-1 h-8 rounded-md bg-primary px-2.5 font-heading text-xs font-bold uppercase tracking-wide text-primary-foreground disabled:opacity-40"
            >
              Next month
            </button>
          </div>
        </div>
      </header>

      <main className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-4 pt-4 pb-6">
        <AnimatePresence mode="popLayout" initial={false} custom={direction.current}>
          <motion.div
            key={screen}
            custom={direction.current}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 28, filter: 'blur(4px)' }),
              center: { opacity: 1, x: 0, filter: 'blur(0px)' },
              exit: (d: number) => ({ opacity: 0, x: d * -28, filter: 'blur(4px)' }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
            className="flex flex-col gap-4"
          >
            {screen === 'home' && <Dashboard />}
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
          </motion.div>
        </AnimatePresence>
      </main>

      <nav aria-label="Main" className="shrink-0 border-t border-border bg-card/90 px-2 pt-1 pb-[calc(env(safe-area-inset-bottom)+0.25rem)] backdrop-blur">
        <ul className="grid grid-cols-6">
          {PRIMARY_NAV.map((n) => (
            <li key={n.id}>
              <NavButton active={screen === n.id} label={n.label} icon={n.icon} onClick={() => setScreen(n.id)} />
            </li>
          ))}
          <li>
            <NavButton active={inMore} label="More" icon={Menu} onClick={() => setMoreOpen(true)} badge={game.news.length > 0 && game.news[0].kind === 'bad' ? '!' : undefined} />
          </li>
        </ul>
      </nav>

      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="More">
        <ul className="grid grid-cols-2 gap-2">
          {MORE_NAV.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  sfx.tap()
                  setScreen(n.id)
                  setMoreOpen(false)
                }}
                className={cn('flex w-full items-center gap-3 rounded-xl border p-3 text-left', screen === n.id ? 'border-primary bg-primary/10' : 'border-border bg-surface')}
              >
                <n.icon className="size-5 text-primary" />
                <span className="font-heading text-base font-bold uppercase tracking-wide">{n.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </Modal>

      {game.activeEvent && (
        <Modal open onClose={() => {}} dismissible={false} title={game.activeEvent.title}>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground text-pretty">{game.activeEvent.body}</p>
          <div className="flex flex-col gap-2">
            {game.activeEvent.choices.map((c) => (
              <button
                key={c.effectId}
                type="button"
                onClick={() => {
                  sfx.confirm()
                  resolveEvent(c.effectId)
                }}
                className="flex flex-col items-start gap-0.5 rounded-xl border border-border bg-surface p-3 text-left hover:border-primary"
              >
                <span className="font-heading text-base font-bold uppercase tracking-wide">{c.label}</span>
                <span className="text-xs text-muted-foreground">{c.description}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}

      {game.tutorialStep < 6 && <Tutorial />}

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div key={toast} initial={{ opacity: 0, y: 16, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.96 }} transition={{ type: 'spring', stiffness: 420, damping: 30 }} className="flex items-center gap-2 rounded-full border border-border bg-popover px-4 py-2 text-sm font-semibold shadow-xl">
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {game.cash < -250000 && (
        <Modal open onClose={() => {}} dismissible={false} title="Bankruptcy">
          <p className="mb-4 text-sm text-muted-foreground">
            {game.company.name} is more than $250k in the red and the bank has called in its loans. The workshop lights go out for the last time.
          </p>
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
      className={cn('flex size-8 items-center justify-center rounded-md transition-colors', active ? 'bg-steel text-foreground' : 'text-muted-foreground hover:text-foreground')}
    >
      {children}
    </button>
  )
}

function NavButton({ active, label, icon: Icon, onClick, badge }: { active: boolean; label: string; icon: typeof Home; onClick: () => void; badge?: string }) {
  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      onClick={() => {
        sfx.tap()
        onClick()
      }}
      className={cn('relative flex w-full flex-col items-center gap-0.5 rounded-lg py-1.5 transition-colors', active ? 'text-primary' : 'text-muted-foreground hover:text-foreground')}
    >
      <motion.span animate={{ y: active ? -1 : 0, scale: active ? 1.08 : 1 }} transition={{ type: 'spring', stiffness: 400, damping: 22 }}>
        <Icon className="size-5" />
      </motion.span>
      <span className="font-heading text-[11px] font-semibold uppercase tracking-wide">{label}</span>
      {badge && <span className="absolute top-0.5 right-3 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">{badge}</span>}
      {active && <motion.span layoutId="nav-indicator" className="absolute -top-1 h-0.5 w-8 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
    </button>
  )
}
