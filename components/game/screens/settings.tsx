'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game/store'
import { GButton, Modal, Panel, SectionTitle } from '../ui'
import { dateLabel } from '@/lib/game/sim/tick'

export function SettingsScreen() {
  const game = useGame((s) => s.game)!
  const settings = useGame((s) => s.settings)
  const setSettings = useGame((s) => s.setSettings)
  const saveNow = useGame((s) => s.saveNow)
  const quitToMenu = useGame((s) => s.quitToMenu)
  const showToast = useGame((s) => s.showToast)
  const [confirmQuit, setConfirmQuit] = useState(false)

  const toggles: { key: keyof typeof settings; label: string; hint: string }[] = [
    { key: 'sound', label: 'Sound effects', hint: 'Taps, confirmations, engine dyno audio' },
    { key: 'haptics', label: 'Haptics', hint: 'Vibrate on achievements (supported devices)' },
    { key: 'reducedMotion', label: 'Reduce motion', hint: 'Disable screen transitions and animations' },
  ]

  return (
    <>
      <SectionTitle>Settings</SectionTitle>

      <Panel title="Preferences">
        <ul className="flex flex-col gap-2">
          {toggles.map((t) => (
            <li key={t.key}>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg glass-inset px-3 py-2.5">
                <span className="flex flex-col">
                  <span className="font-semibold">{t.label}</span>
                  <span className="text-xs text-muted-foreground">{t.hint}</span>
                </span>
                <input type="checkbox" checked={settings[t.key]} onChange={(e) => setSettings({ [t.key]: e.target.checked })} className="size-5 accent-primary" />
              </label>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Save">
        <p className="mb-3 text-xs text-muted-foreground">
          Slot {game.slot} · {game.company.name} · {dateLabel(game)}. The game autosaves every month and after every action.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <GButton
            variant="secondary"
            onClick={() => {
              saveNow()
              showToast('Game saved')
            }}
          >
            Save now
          </GButton>
          <GButton variant="danger" onClick={() => setConfirmQuit(true)}>
            Quit to menu
          </GButton>
        </div>
      </Panel>

      <Panel title="About">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Bike Company Tycoon. A single-player motorcycle manufacturing simulation spanning 1960 to 2040. All data stays on this device.
        </p>
        <a href="/gdd" target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-foreground underline underline-offset-4 hover:text-gold">
          Open the Game Design Document
        </a>
      </Panel>

      <Modal open={confirmQuit} onClose={() => setConfirmQuit(false)} title="Quit to menu?">
        <p className="mb-4 text-sm text-muted-foreground">Your progress is saved automatically. You can continue from the main menu.</p>
        <div className="grid grid-cols-2 gap-2">
          <GButton variant="secondary" onClick={() => setConfirmQuit(false)}>
            Stay
          </GButton>
          <GButton onClick={quitToMenu}>Quit</GButton>
        </div>
      </Modal>
    </>
  )
}
