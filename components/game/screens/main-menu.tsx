'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { listSaves, useGame, type SaveMeta } from '@/lib/game/store'
import { formatMoney, MONTH_NAMES } from '@/lib/game/sim/tick'
import { COMPANY_LEVELS } from '@/lib/game/data/world'
import { FULL_BUILD, type BikeSpec } from '@/lib/game/spec'
import { sfx } from '@/lib/game/audio'
import { cn } from '@/lib/utils'
import { GButton, Modal, Pill } from '../ui'
import { NewCompanyWizard } from './new-company'
import { Bike2D } from '../design/bike-2d'
import { DoorOpen, FolderOpen, Play, Plus, Settings2, Trash2 } from 'lucide-react'

const FEATURES = ['Build your engine', 'Design the chassis', 'Thousands of parts', 'Ready for critique?', 'Become a market leader']

/** Showcase bikes that assemble themselves on the title screen. */
const SHOWCASE: BikeSpec[] = [
  { category: 'sport', paint: '#d8232a', accent: '#ffffff', finish: 'gloss', fairing: 'full', exhaust: 'underseat', wheels: 'forged', tires: 'sport', frame: 'twinspar', frameMaterial: 'aluminum', fork: 'usd', shock: 'linkage', frontBrake: 'radial', rearDisc: true, electronics: ['abs', 'tc', 'tft', 'qs'], quality: 4, engine: { layout: 'inline', cylinders: 4, cooling: 'liquid', electric: false } },
  { category: 'cafe', paint: '#1f6f3a', accent: '#f2d680', finish: 'satin', fairing: 'none', exhaust: 'megaphone', wheels: 'spoke', tires: 'touring', frame: 'doublecradle', frameMaterial: 'steel', fork: 'telescopic', shock: 'dual', frontBrake: 'twin', rearDisc: false, electronics: [], quality: 3, engine: { layout: 'parallel', cylinders: 2, cooling: 'air', electric: false } },
  { category: 'adventure', paint: '#e38a1c', accent: '#1b1d21', finish: 'matte', fairing: 'touring', exhaust: 'slipon', wheels: 'spoke', tires: 'offroad', frame: 'trellis', frameMaterial: 'steel', fork: 'usd', shock: 'semiactive', frontBrake: 'twin', rearDisc: true, electronics: ['abs', 'tc', 'tft', 'cruise', 'modes'], quality: 4, engine: { layout: 'boxer', cylinders: 2, cooling: 'oil', electric: false } },
  { category: 'cruiser', paint: '#111317', accent: '#d9a21b', finish: 'metallic', fairing: 'none', exhaust: 'twin', wheels: 'alloy', tires: 'touring', frame: 'cradle', frameMaterial: 'steel', fork: 'cartridge', shock: 'dual', frontBrake: 'single', rearDisc: true, electronics: ['abs'], quality: 3, engine: { layout: 'v', cylinders: 2, cooling: 'air', electric: false } },
  { category: 'naked', paint: '#1b6fd8', accent: '#ffffff', finish: 'gloss', fairing: 'none', exhaust: 'titanium', wheels: 'carbon', tires: 'track', frame: 'perimeter', frameMaterial: 'carbon', fork: 'semiactive', shock: 'semiactive', frontBrake: 'monoblock', rearDisc: true, electronics: ['abs', 'tc', 'tft', 'qs', 'imu', 'radar'], quality: 5, engine: { layout: 'single', cylinders: 1, cooling: 'liquid', electric: true, motorType: 'mid' } },
]

const STAGE_MS = 520
const HOLD_MS = 3200

function AssemblyShowcase() {
  const [bikeIndex, setBikeIndex] = useState(0)
  const [stage, setStage] = useState(0)

  useEffect(() => {
    const done = stage >= FULL_BUILD
    const id = window.setTimeout(
      () => {
        if (done) {
          setBikeIndex((i) => (i + 1) % SHOWCASE.length)
          setStage(0)
        } else {
          setStage((s) => s + 1)
        }
      },
      done ? HOLD_MS : STAGE_MS,
    )
    return () => window.clearTimeout(id)
  }, [stage, bikeIndex])

  const spec = SHOWCASE[bikeIndex]

  return (
    <div className="relative flex w-full flex-1 items-center justify-center">
      <SpeedLines active={stage >= FULL_BUILD} />
      <AnimatePresence mode="wait">
        <motion.div key={bikeIndex} initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -140, transition: { duration: 0.35, ease: 'easeIn' } }} transition={{ type: 'spring', stiffness: 160, damping: 22 }} className="relative h-56 w-full max-w-2xl sm:h-72 lg:h-80">
          <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }} className="h-full w-full">
            <Bike2D spec={spec} stage={stage} className="drop-shadow-[0_28px_32px_rgba(0,0,0,0.5)]" />
          </motion.div>
        </motion.div>
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
        <AnimatePresence mode="wait">
          <motion.span key={`${bikeIndex}-${stage >= FULL_BUILD}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="rounded-full bg-black/30 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-foreground/70 backdrop-blur">
            {stage >= FULL_BUILD ? `${spec.category} · ready for critique` : `Assembling ${spec.category}`}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  )
}

function SpeedLines({ active }: { active: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 7 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
          style={{ top: `${22 + i * 9}%`, width: `${30 + (i % 3) * 14}%` }}
          initial={{ x: '140%', opacity: 0 }}
          animate={active ? { x: ['140%', '-140%'], opacity: [0, 0.9, 0] } : { x: '140%', opacity: 0 }}
          transition={{ duration: 1.1 + (i % 3) * 0.25, repeat: Infinity, delay: i * 0.17, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

function Sparks() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 14 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute size-1 rounded-full bg-accent/70"
          style={{ left: `${(i * 37) % 100}%`, bottom: '-2%' }}
          animate={{ y: ['0vh', '-110vh'], opacity: [0, 0.8, 0] }}
          transition={{ duration: 9 + (i % 5) * 2, repeat: Infinity, delay: i * 0.9, ease: 'linear' }}
        />
      ))}
    </div>
  )
}

function Title() {
  const words: [string, number][] = [
    ['Bike', 0],
    ['Company', 0.08],
    ['Tycoon', 0.16],
  ]
  return (
    <h1 className="text-shadow-display font-display text-6xl leading-[0.9] uppercase text-foreground text-balance sm:text-8xl">
      {words.map(([w, d]) => (
        <motion.span key={w} initial={{ opacity: 0, y: 40, rotateX: -40 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.15 + d, type: 'spring', stiffness: 220, damping: 20 }} className="block">
          {w}
        </motion.span>
      ))}
    </h1>
  )
}

function Tagline() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setI((v) => (v + 1) % FEATURES.length), 2600)
    return () => window.clearInterval(id)
  }, [])
  return (
    <div className="relative h-7 overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.p key={i} initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -22, opacity: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }} className="font-display text-xl tracking-wide text-accent sm:text-2xl">
          {FEATURES[i]}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

const menuList = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.45 } } }
const menuItem = { hidden: { opacity: 0, x: -28 }, show: { opacity: 1, x: 0, transition: { type: 'spring' as const, stiffness: 320, damping: 26 } } }

function MenuButton({ icon: Icon, label, sub, onClick, primary, danger }: { icon: typeof Play; label: string; sub?: string; onClick: () => void; primary?: boolean; danger?: boolean }) {
  return (
    <motion.button
      type="button"
      variants={menuItem}
      whileHover={{ x: 8 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => {
        sfx.tap()
        onClick()
      }}
      className={cn(
        'group relative flex h-14 w-full items-center gap-3 overflow-hidden rounded-xl px-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/60',
        primary ? 'bg-primary text-primary-foreground shadow-[0_6px_18px_rgba(0,0,0,0.3),inset_0_-2px_0_rgba(0,0,0,0.08)]' : danger ? 'glass text-foreground hover:bg-destructive/20' : 'glass text-foreground hover:bg-white/15',
      )}
    >
      {primary && <span aria-hidden className="animate-shine pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent" />}
      <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', primary ? 'bg-primary-foreground/10' : 'bg-white/10')}>
        <Icon className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="font-display truncate text-xl uppercase tracking-wide">{label}</span>
        {sub && <span className={cn('truncate text-[11px]', primary ? 'text-primary-foreground/70' : 'text-muted-foreground')}>{sub}</span>}
      </span>
      <span aria-hidden className="translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100">
        ›
      </span>
    </motion.button>
  )
}

export function MainMenu() {
  const [saves, setSaves] = useState<SaveMeta[]>(() => listSaves())
  const [wizardSlot, setWizardSlot] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [slotsMode, setSlotsMode] = useState<'load' | 'new' | null>(null)
  const [showOptions, setShowOptions] = useState(false)
  const [confirmExit, setConfirmExit] = useState(false)
  const [exited, setExited] = useState(false)
  const loadGame = useGame((s) => s.loadGame)
  const deleteSave = useGame((s) => s.deleteSave)
  const showToast = useGame((s) => s.showToast)
  const settings = useGame((s) => s.settings)
  const setSettings = useGame((s) => s.setSettings)

  const slots = [1, 2, 3].map((slot) => ({ slot, meta: saves.find((m) => m.slot === slot) ?? null }))
  const hasSaves = saves.length > 0
  const latest = [...saves].sort((a, b) => b.savedAt - a.savedAt)[0]
  const freeSlot = slots.find((s) => !s.meta)?.slot

  const startNew = () => {
    if (freeSlot) setWizardSlot(freeSlot)
    else setSlotsMode('new')
  }

  const exitGame = () => {
    setConfirmExit(false)
    setExited(true)
    window.setTimeout(() => window.close(), 400)
  }

  if (wizardSlot !== null) {
    return <NewCompanyWizard slot={wizardSlot} onCancel={() => setWizardSlot(null)} />
  }

  const toggles: { key: keyof typeof settings; label: string; hint: string }[] = [
    { key: 'sound', label: 'Sound effects', hint: 'Taps, confirmations, engine dyno audio' },
    { key: 'music', label: 'Music', hint: 'Workshop radio' },
    { key: 'haptics', label: 'Haptics', hint: 'Vibrate on achievements (supported devices)' },
    { key: 'reducedMotion', label: 'Reduce motion', hint: 'Disable screen transitions and animations' },
  ]

  return (
    <main className="blueprint relative flex min-h-dvh flex-col overflow-hidden px-6 pt-10 pb-8">
      <Sparks />
      <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: [0.25, 0.5, 0.25] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} className="pointer-events-none absolute -top-40 left-1/2 h-[32rem] w-[60rem] -translate-x-1/2 rounded-[100%] bg-primary/20 blur-3xl" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col lg:flex-row lg:items-center lg:gap-10">
        <div className="flex flex-col items-center gap-2 text-center lg:w-[26rem] lg:shrink-0 lg:items-start lg:text-left">
          <motion.p initial={{ opacity: 0, letterSpacing: '0.8em' }} animate={{ opacity: 1, letterSpacing: '0.4em' }} transition={{ delay: 0.05, duration: 0.8 }} className="font-heading text-xs font-semibold uppercase text-foreground/60">
            1960 — 2040
          </motion.p>
          <Title />
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-1">
            <Tagline />
          </motion.div>

          <motion.nav aria-label="Main menu" variants={menuList} initial="hidden" animate="show" className="mt-6 flex w-full max-w-sm flex-col gap-2.5">
            {hasSaves && latest && (
              <MenuButton
                icon={Play}
                label="Continue"
                sub={`${latest.name} · ${MONTH_NAMES[latest.month - 1]} ${latest.year}`}
                primary
                onClick={() => {
                  if (!loadGame(latest.slot)) showToast('Save file is from an incompatible version.')
                }}
              />
            )}
            <MenuButton icon={Plus} label="New Game" sub={freeSlot ? `Found a company in slot ${freeSlot}` : 'All slots full — pick one to replace'} primary={!hasSaves} onClick={startNew} />
            {hasSaves && <MenuButton icon={FolderOpen} label="Load Game" sub={`${saves.length} of 3 slots used`} onClick={() => setSlotsMode('load')} />}
            <MenuButton icon={Settings2} label="Options" sub="Sound, haptics, motion" onClick={() => setShowOptions(true)} />
            <MenuButton icon={DoorOpen} label="Exit" sub="Close the workshop" danger onClick={() => setConfirmExit(true)} />
          </motion.nav>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, duration: 0.6 }} className="relative mt-6 flex min-h-64 flex-1 flex-col lg:mt-0">
          <div aria-hidden className="absolute inset-x-10 bottom-[12%] h-10 rounded-[100%] bg-black/35 blur-2xl" />
          <AssemblyShowcase />
        </motion.div>
      </div>

      <motion.ul initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.9 } } }} className="relative mt-6 flex flex-wrap justify-center gap-x-5 gap-y-1 font-display text-sm uppercase tracking-wider text-foreground/55">
        {FEATURES.map((f) => (
          <motion.li key={f} variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>
            {f}
          </motion.li>
        ))}
      </motion.ul>

      <Modal open={slotsMode !== null} onClose={() => setSlotsMode(null)} title={slotsMode === 'new' ? 'Choose a slot to replace' : 'Load Game'}>
        <ul className="flex flex-col gap-3">
          {slots.map(({ slot, meta }, i) => (
            <motion.li key={slot} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass-inset flex items-center gap-3 rounded-xl p-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/40 font-display text-xl">{slot}</div>
              {meta ? (
                <>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-heading text-lg font-bold">{meta.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {MONTH_NAMES[meta.month - 1]} {meta.year} · {formatMoney(meta.cash)} · {COMPANY_LEVELS[meta.level - 1]?.name}
                    </span>
                  </div>
                  {slotsMode === 'new' ? (
                    <GButton size="sm" variant="danger" onClick={() => setConfirmDelete(slot)}>
                      Replace
                    </GButton>
                  ) : (
                    <>
                      <GButton
                        size="sm"
                        onClick={() => {
                          if (!loadGame(slot)) showToast('Save file is from an incompatible version.')
                        }}
                      >
                        Load
                      </GButton>
                      <button type="button" aria-label={`Delete save ${slot}`} onClick={() => setConfirmDelete(slot)} className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive">
                        <Trash2 className="size-4" />
                      </button>
                    </>
                  )}
                </>
              ) : (
                <>
                  <div className="flex flex-1 flex-col">
                    <span className="font-heading text-lg font-bold text-muted-foreground">Empty slot</span>
                    <Pill>New game</Pill>
                  </div>
                  <GButton size="sm" variant="secondary" onClick={() => setWizardSlot(slot)}>
                    Create
                  </GButton>
                </>
              )}
            </motion.li>
          ))}
        </ul>
      </Modal>

      <Modal open={confirmDelete !== null} onClose={() => setConfirmDelete(null)} title="Delete save?">
        <p className="mb-4 text-sm text-muted-foreground">This permanently removes the company in slot {confirmDelete}. There is no undo.</p>
        <div className="flex gap-2">
          <GButton variant="secondary" block onClick={() => setConfirmDelete(null)}>
            Keep
          </GButton>
          <GButton
            variant="danger"
            block
            onClick={() => {
              const slot = confirmDelete
              if (slot !== null) deleteSave(slot)
              setSaves(listSaves())
              setConfirmDelete(null)
              if (slotsMode === 'new' && slot !== null) {
                setSlotsMode(null)
                setWizardSlot(slot)
              }
            }}
          >
            Delete
          </GButton>
        </div>
      </Modal>

      <Modal open={showOptions} onClose={() => setShowOptions(false)} title="Options">
        <ul className="flex flex-col gap-2">
          {toggles.map((t, i) => (
            <motion.li key={t.key} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
              <label className="glass-inset flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5">
                <span className="flex flex-col">
                  <span className="font-semibold">{t.label}</span>
                  <span className="text-xs text-muted-foreground">{t.hint}</span>
                </span>
                <input
                  type="checkbox"
                  checked={settings[t.key]}
                  onChange={(e) => {
                    sfx.tap()
                    setSettings({ [t.key]: e.target.checked })
                  }}
                  className="size-5 accent-primary"
                />
              </label>
            </motion.li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Bike Company Tycoon · 1960 to 2040. All saves stay on this device.</p>
        <GButton block className="mt-4" onClick={() => setShowOptions(false)}>
          Done
        </GButton>
      </Modal>

      <Modal open={confirmExit} onClose={() => setConfirmExit(false)} title="Leave the workshop?">
        <p className="mb-4 text-sm text-muted-foreground">Every company autosaves, so nothing is lost. Come back any time to pick up where you left off.</p>
        <div className="grid grid-cols-2 gap-2">
          <GButton variant="secondary" onClick={() => setConfirmExit(false)}>
            Stay
          </GButton>
          <GButton variant="danger" onClick={exitGame}>
            Exit
          </GButton>
        </div>
      </Modal>

      <AnimatePresence>
        {exited && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-4 bg-background/95 px-6 text-center backdrop-blur">
            <motion.p initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }} className="font-display text-4xl uppercase tracking-wide">
              Lights off in the workshop
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="max-w-sm text-sm text-muted-foreground">
              Your browser may keep this tab open. You can close it now, or head back to the menu.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
              <GButton variant="secondary" onClick={() => setExited(false)}>
                Back to menu
              </GButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
