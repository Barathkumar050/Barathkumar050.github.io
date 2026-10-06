'use client'

import { useState } from 'react'
import { listSaves, useGame, type SaveMeta } from '@/lib/game/store'
import { formatMoney, MONTH_NAMES } from '@/lib/game/sim/tick'
import { COMPANY_LEVELS } from '@/lib/game/data/world'
import { GButton, Modal, Pill } from '../ui'
import { NewCompanyWizard } from './new-company'
import { Trash2 } from 'lucide-react'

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
    <main className="relative flex min-h-dvh flex-col bg-background">
      <div className="relative h-[52dvh] w-full overflow-hidden">
        <img src="/art/hero.webp" alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/30 to-background" />
      </div>

      <div className="relative -mt-24 flex flex-1 flex-col items-center gap-6 px-6 pb-10">
        <header className="flex flex-col items-center gap-1 text-center">
          <p className="font-heading text-sm font-semibold uppercase tracking-[0.35em] text-primary">1960 — 2040</p>
          <h1 className="font-heading text-6xl leading-[0.9] font-extrabold uppercase tracking-tight text-foreground text-balance sm:text-7xl">
            Bike Company
            <br />
            <span className="text-primary">Tycoon</span>
          </h1>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground text-pretty">
            From a one-room workshop to a global motorcycle empire. Engineer, design, build, race, sell.
          </p>
        </header>

        <div className="flex w-full max-w-sm flex-col gap-3">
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

        <ul className="mt-auto flex flex-wrap justify-center gap-x-5 gap-y-1 text-[11px] uppercase tracking-wider text-muted-foreground">
          <li>Engine designer</li>
          <li>3D studio</li>
          <li>Factory</li>
          <li>Global market</li>
          <li>Racing</li>
        </ul>
      </div>

      <Modal open={showSlots} onClose={() => setShowSlots(false)} title="Save Slots">
        <ul className="flex flex-col gap-3">
          {slots.map(({ slot, meta }) => (
            <li key={slot} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-steel font-heading text-lg font-bold">{slot}</div>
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
                    className="rounded-md p-2 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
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
