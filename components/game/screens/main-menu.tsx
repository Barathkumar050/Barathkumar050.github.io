'use client'

import { useState } from 'react'
import { listSaves, useGame, type SaveMeta } from '@/lib/game/store'
import { formatMoney, MONTH_NAMES } from '@/lib/game/sim/tick'
import { COMPANY_LEVELS } from '@/lib/game/data/world'
import { GButton, Modal, Pill } from '../ui'
import { NewCompanyWizard } from './new-company'
import { Trash2 } from 'lucide-react'

const FEATURES = ['Build your engine', 'Design the chassis', 'Thousands of parts', 'Ready for critique?', 'Become a market leader']

export function MainMenu() {
  const [saves, setSaves] = useState<SaveMeta[]>(() => listSaves())
  const [wizardSlot, setWizardSlot] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [showSlots, setShowSlots] = useState(false)
  const loadGame = useGame((s) => s.loadGame)
  const deleteSave = useGame((s) => s.deleteSave)
  const showToast = useGame((s) => s.showToast)

  const slots = [1, 2, 3].map((slot) => ({ slot, meta: saves.find((m) => m.slot === slot) ?? null }))
  const hasSaves = saves.length > 0
  const latest = [...saves].sort((a, b) => b.savedAt - a.savedAt)[0]

  if (wizardSlot !== null) {
    return <NewCompanyWizard slot={wizardSlot} onCancel={() => setWizardSlot(null)} />
  }

  return (
    <main className="blueprint relative flex min-h-dvh flex-col items-center overflow-hidden px-6 pt-10 pb-8">
      <header className="animate-page-in flex flex-col items-center gap-2 text-center">
        <p className="font-heading text-xs font-semibold uppercase tracking-[0.4em] text-foreground/60">1960 — 2040</p>
        <h1 className="text-shadow-display font-display text-6xl leading-[0.9] uppercase text-foreground text-balance sm:text-8xl">
          Bike Company
          <br />
          Tycoon
        </h1>
        <p className="font-display mt-1 text-xl tracking-wide text-accent sm:text-2xl">Build your dream bike!</p>
      </header>

      <div className="relative mt-4 flex w-full max-w-3xl flex-1 items-center justify-center">
        <div className="absolute inset-x-10 bottom-[18%] h-10 rounded-[100%] bg-black/35 blur-2xl" aria-hidden />
        <img
          src="/bikes/sport.webp"
          alt="Red sport motorcycle"
          className="animate-float relative w-full max-w-2xl drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)]"
          style={{ animationDelay: '0.2s' }}
        />
      </div>

      <div className="animate-page-in flex w-full max-w-sm flex-col gap-3" style={{ animationDelay: '0.15s' }}>
        {hasSaves && latest && (
          <GButton
            size="lg"
            block
            onClick={() => {
              if (!loadGame(latest.slot)) showToast('Save file is from an incompatible version.')
            }}
          >
            Continue — {latest.name}
          </GButton>
        )}
        <GButton size="lg" block variant={hasSaves ? 'secondary' : 'primary'} onClick={() => setShowSlots(true)}>
          {hasSaves ? 'Load / New Company' : 'Start New Company'}
        </GButton>
      </div>

      <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-1 font-display text-sm uppercase tracking-wider text-foreground/55">
        {FEATURES.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      <Modal open={showSlots} onClose={() => setShowSlots(false)} title="Save Slots">
        <ul className="flex flex-col gap-3">
          {slots.map(({ slot, meta }) => (
            <li key={slot} className="glass-inset flex items-center gap-3 rounded-xl p-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/40 font-display text-xl">{slot}</div>
              {meta ? (
                <>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-heading text-lg font-bold">{meta.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {MONTH_NAMES[meta.month - 1]} {meta.year} · {formatMoney(meta.cash)} · {COMPANY_LEVELS[meta.level - 1]?.name}
                    </span>
                  </div>
                  <GButton
                    size="sm"
                    onClick={() => {
                      if (!loadGame(slot)) showToast('Save file is from an incompatible version.')
                    }}
                  >
                    Load
                  </GButton>
                  <button
                    type="button"
                    aria-label={`Delete save ${slot}`}
                    onClick={() => setConfirmDelete(slot)}
                    className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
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
            </li>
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
              if (confirmDelete !== null) deleteSave(confirmDelete)
              setSaves(listSaves())
              setConfirmDelete(null)
            }}
          >
            Delete
          </GButton>
        </div>
      </Modal>
    </main>
  )
}
