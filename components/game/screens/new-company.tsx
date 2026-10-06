'use client'

import { useState } from 'react'
import { useGame } from '@/lib/game/store'
import { COUNTRIES, PHILOSOPHIES } from '@/lib/game/data/world'
import { PAINT_COLORS } from '@/lib/game/data/parts'
import type { Difficulty, Philosophy } from '@/lib/game/types'
import { GButton, Logo, OptionGrid, Segmented } from '../ui'
import { ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { sfx } from '@/lib/game/audio'

const DIFFICULTIES: { id: Difficulty; name: string; description: string }[] = [
  { id: 'easy', name: 'Relaxed', description: '$600k start, gentle rivals' },
  { id: 'normal', name: 'Standard', description: '$320k start, fair rivals' },
  { id: 'hard', name: 'Hardcore', description: '$160k start, cut-throat rivals' },
]

export function NewCompanyWizard({ slot, onCancel }: { slot: number; onCancel: () => void }) {
  const newGame = useGame((s) => s.newGame)
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [country, setCountry] = useState(COUNTRIES[3])
  const [philosophy, setPhilosophy] = useState<Philosophy>('reliability')
  const [logoShape, setLogoShape] = useState(0)
  const [logoColor, setLogoColor] = useState(PAINT_COLORS[1].hex)
  const [difficulty, setDifficulty] = useState<Difficulty>('normal')

  const steps = ['Identity', 'Philosophy', 'Difficulty']
  const canNext = step === 0 ? name.trim().length >= 2 : true

  const finish = () => {
    sfx.confirm()
    newGame({ slot, name: name.trim(), country, philosophy, logoShape, logoColor, difficulty })
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-5 pt-[calc(env(safe-area-inset-top)+1rem)] pb-8">
      <header className="flex items-center gap-3">
        <button type="button" aria-label="Back" onClick={() => (step === 0 ? onCancel() : setStep(step - 1))} className="rounded-md p-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-5" />
        </button>
        <div className="flex flex-col">
          <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
            Step {step + 1} of {steps.length}
          </span>
          <h1 className="font-heading text-3xl font-bold uppercase tracking-wide">{steps[step]}</h1>
        </div>
      </header>

      <div className="flex gap-1">
        {steps.map((s, i) => (
          <span key={s} className={cn('h-1 flex-1 rounded-full', i <= step ? 'bg-primary' : 'bg-steel')} />
        ))}
      </div>

      {step === 0 && (
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
            <Logo shape={logoShape} color={logoColor} size={72} />
            <div className="flex flex-col">
              <span className="font-heading text-2xl font-bold uppercase leading-none">{name.trim() || 'Your Company'}</span>
              <span className="text-xs text-muted-foreground">Est. 1960 · {country}</span>
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Company name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 24))}
              placeholder="e.g. Meridian Motor Works"
              autoFocus
              className="h-12 rounded-lg border border-input bg-surface px-3 font-heading text-lg font-semibold outline-none focus:border-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Home country</span>
            <select value={country} onChange={(e) => setCountry(e.target.value)} className="h-12 rounded-lg border border-input bg-surface px-3 font-heading text-lg font-semibold outline-none focus:border-primary">
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Logo</span>
            <div className="flex gap-2">
              {[0, 1, 2, 3, 4, 5].map((shape) => (
                <button
                  key={shape}
                  type="button"
                  aria-label={`Logo shape ${shape + 1}`}
                  aria-pressed={logoShape === shape}
                  onClick={() => setLogoShape(shape)}
                  className={cn('flex flex-1 items-center justify-center rounded-lg border p-1.5', logoShape === shape ? 'border-primary bg-primary/10' : 'border-border bg-surface')}
                >
                  <Logo shape={shape} color={logoColor} size={34} />
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {PAINT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  aria-label={c.name}
                  aria-pressed={logoColor === c.hex}
                  onClick={() => setLogoColor(c.hex)}
                  className={cn('size-8 rounded-full border-2', logoColor === c.hex ? 'border-foreground' : 'border-transparent')}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground text-pretty">Your philosophy shapes every bike you build. It can never be changed.</p>
          <OptionGrid
            options={(Object.keys(PHILOSOPHIES) as Philosophy[]).map((id) => ({ id, name: PHILOSOPHIES[id].name, description: PHILOSOPHIES[id].description, meta: PHILOSOPHIES[id].bonus }))}
            value={philosophy}
            onChange={setPhilosophy}
          />
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <Segmented options={DIFFICULTIES.map((d) => ({ id: d.id, label: d.name }))} value={difficulty} onChange={setDifficulty} />
          <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">{DIFFICULTIES.find((d) => d.id === difficulty)?.description}</div>
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="mb-2 font-heading text-lg font-bold uppercase tracking-wide">Summary</h2>
            <dl className="grid grid-cols-2 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Company</dt>
              <dd className="text-right font-semibold">{name.trim()}</dd>
              <dt className="text-muted-foreground">Country</dt>
              <dd className="text-right font-semibold">{country}</dd>
              <dt className="text-muted-foreground">Philosophy</dt>
              <dd className="text-right font-semibold">{PHILOSOPHIES[philosophy].name}</dd>
              <dt className="text-muted-foreground">Starts</dt>
              <dd className="text-right font-semibold">January 1960</dd>
            </dl>
          </div>
        </div>
      )}

      <div className="mt-auto flex gap-2 pt-4">
        {step < steps.length - 1 ? (
          <GButton size="lg" block disabled={!canNext} onClick={() => setStep(step + 1)}>
            Next
          </GButton>
        ) : (
          <GButton size="lg" block onClick={finish}>
            Found {name.trim() || 'Company'}
          </GButton>
        )}
      </div>
    </main>
  )
}
