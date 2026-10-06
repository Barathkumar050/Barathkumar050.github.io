'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useGame } from '@/lib/game/store'
import { COUNTRIES, PHILOSOPHIES } from '@/lib/game/data/world'
import { LOGOS, LOGO_COLORS, LOGO_FAMILIES, type LogoFamily } from '@/lib/game/data/logos'
import type { Difficulty, Philosophy } from '@/lib/game/types'
import { GButton, Logo, OptionGrid, Segmented } from '../ui'
import { ArrowLeft, Check, Dices, Pipette } from 'lucide-react'
import { cn } from '@/lib/utils'
import { sfx } from '@/lib/game/audio'

const DIFFICULTIES: { id: Difficulty; name: string; description: string; cash: string }[] = [
  { id: 'easy', name: 'Relaxed', description: 'Generous seed money, forgiving rivals and cheaper loans. Good for learning the ropes.', cash: '$900k' },
  { id: 'normal', name: 'Standard', description: 'A fair fight. Rivals release competent bikes and the bank charges real interest.', cash: '$650k' },
  { id: 'hard', name: 'Hardcore', description: 'Tight cash, ruthless competitors, harsher reviews. Every month counts.', cash: '$400k' },
]

const STEPS = ['Identity', 'Brand', 'Philosophy', 'Difficulty'] as const

const NAME_PARTS = {
  a: ['Meridian', 'Northwind', 'Ironside', 'Vantage', 'Helios', 'Kestrel', 'Falcon', 'Arrow', 'Summit', 'Harbor', 'Atlas', 'Orion', 'Redline', 'Granite', 'Sterling', 'Monarch'],
  b: ['Motor Works', 'Motorcycles', 'Cycles', 'Moto', 'Engineering', 'Motor Co.', 'Machines', 'Racing', 'Motori', 'Werke'],
}

const slide = {
  initial: { opacity: 0, x: 32 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -32 },
  transition: { duration: 0.28, ease: [0.2, 0.8, 0.2, 1] as const },
}

export function NewCompanyWizard({ slot, onCancel }: { slot: number; onCancel: () => void }) {
  const newGame = useGame((s) => s.newGame)
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [country, setCountry] = useState(COUNTRIES[3])
  const [philosophy, setPhilosophy] = useState<Philosophy>('reliability')
  const [logoShape, setLogoShape] = useState(0)
  const [logoColor, setLogoColor] = useState(LOGO_COLORS[0].hex)
  const [logoSecondary, setLogoSecondary] = useState(LOGO_COLORS[18].hex)
  const [family, setFamily] = useState<LogoFamily | 'all'>('all')
  const [difficulty, setDifficulty] = useState<Difficulty>('normal')

  const initial = (name.trim()[0] ?? 'M').toUpperCase()
  const canNext = step === 0 ? name.trim().length >= 2 : true
  const visibleLogos = useMemo(() => (family === 'all' ? LOGOS : LOGOS.filter((l) => l.family === family)), [family])

  const randomize = () => {
    sfx.tap()
    setLogoShape(Math.floor(Math.random() * LOGOS.length))
    const a = LOGO_COLORS[Math.floor(Math.random() * (LOGO_COLORS.length - 3))].hex
    let b = LOGO_COLORS[Math.floor(Math.random() * LOGO_COLORS.length)].hex
    if (b === a) b = LOGO_COLORS[18].hex
    setLogoColor(a)
    setLogoSecondary(b)
  }

  const randomName = () => {
    sfx.tap()
    setName(`${NAME_PARTS.a[Math.floor(Math.random() * NAME_PARTS.a.length)]} ${NAME_PARTS.b[Math.floor(Math.random() * NAME_PARTS.b.length)]}`)
  }

  const finish = () => {
    sfx.confirm()
    newGame({ slot, name: name.trim(), country, philosophy, logoShape, logoColor, logoSecondary, difficulty })
  }

  const next = () => {
    sfx.tap()
    setStep((s) => Math.min(STEPS.length - 1, s + 1))
  }
  const back = () => {
    sfx.tap()
    if (step === 0) onCancel()
    else setStep((s) => s - 1)
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-5 pt-[calc(env(safe-area-inset-top)+1rem)] pb-8">
      <header className="flex items-center gap-3">
        <button type="button" aria-label="Back" onClick={back} className="rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="size-5" />
        </button>
        <div className="flex flex-col">
          <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
            Found a company · {step + 1} / {STEPS.length}
          </span>
          <h1 className="font-heading text-3xl font-bold uppercase tracking-wide">{STEPS[step]}</h1>
        </div>
      </header>

      <ol className="flex gap-1.5" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-steel">
            <motion.span className="absolute inset-y-0 left-0 rounded-full bg-primary" initial={false} animate={{ width: i < step ? '100%' : i === step ? '55%' : '0%' }} transition={{ duration: 0.4, ease: 'easeOut' }} />
          </li>
        ))}
      </ol>

      {/* live brand card */}
      <motion.div layout className="relative overflow-hidden rounded-2xl border border-border bg-card p-4" style={{ boxShadow: `inset 0 0 0 1px ${logoColor}22` }}>
        <div className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full opacity-20 blur-3xl" style={{ background: logoColor }} />
        <div className="relative flex items-center gap-4">
          <motion.div key={`${logoShape}-${logoColor}-${logoSecondary}`} initial={{ scale: 0.7, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 20 }} className="shrink-0 rounded-2xl bg-surface p-2">
            <Logo shape={logoShape} color={logoColor} secondary={logoSecondary} initial={initial} size={72} />
          </motion.div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-heading text-2xl font-bold uppercase leading-none">{name.trim() || 'Your Company'}</span>
            <span className="mt-1 text-xs text-muted-foreground">
              Est. 1960 · {country} · {PHILOSOPHIES[philosophy].name}
            </span>
            <span className="mt-2 inline-flex w-fit rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider" style={{ background: `${logoColor}22`, color: logoColor }}>
              {LOGOS[logoShape].name}
            </span>
          </div>
        </div>
      </motion.div>

      <AnimatePresence mode="wait" initial={false}>
        {step === 0 && (
          <motion.div key="identity" {...slide} className="flex flex-col gap-5">
            <label className="flex flex-col gap-1">
              <span className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
                Company name
                <button type="button" onClick={randomName} className="inline-flex items-center gap-1 text-primary">
                  <Dices className="size-3.5" /> Suggest
                </button>
              </span>
              <input value={name} onChange={(e) => setName(e.target.value.slice(0, 24))} placeholder="e.g. Meridian Motor Works" autoFocus className="h-12 rounded-lg border border-input bg-surface px-3 font-heading text-lg font-semibold outline-none transition-colors focus:border-primary" />
            </label>

            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Home country</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {COUNTRIES.map((c) => (
                  <button key={c} type="button" aria-pressed={country === c} onClick={() => { sfx.tap(); setCountry(c) }} className={cn('rounded-lg border px-3 py-2 text-left font-heading text-sm font-bold uppercase tracking-wide transition-colors', country === c ? 'border-primary bg-primary/10 text-foreground' : 'border-border bg-surface text-muted-foreground hover:text-foreground')}>
                    {c}
                  </button>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">Your home region gets a loyalty bonus; the rest of the world must be won with marketing and dealers.</p>
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="brand" {...slide} className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <Segmented options={[{ id: 'all' as const, label: 'All' }, ...LOGO_FAMILIES.map((f) => ({ id: f.id, label: f.name }))]} value={family} onChange={setFamily} className="min-w-0 flex-1" />
              <button type="button" onClick={randomize} aria-label="Randomize logo" className="ml-2 inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-primary transition-colors hover:bg-steel">
                <Dices className="size-5" />
              </button>
            </div>

            <div role="radiogroup" aria-label="Logo" className="grid grid-cols-5 gap-2 sm:grid-cols-6">
              <AnimatePresence initial={false}>
                {visibleLogos.map((l, i) => {
                  const selected = logoShape === l.id
                  return (
                    <motion.button
                      key={l.id}
                      layout
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ delay: Math.min(i * 0.012, 0.25), duration: 0.2 }}
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={l.name}
                      onClick={() => { sfx.tap(); setLogoShape(l.id) }}
                      className={cn('relative flex aspect-square items-center justify-center rounded-xl border p-1.5 transition-colors', selected ? 'border-primary bg-primary/10' : 'border-border bg-surface hover:border-muted-foreground/40')}
                    >
                      <Logo shape={l.id} color={logoColor} secondary={logoSecondary} initial={initial} size={40} />
                      {selected && (
                        <motion.span layoutId="logo-check" className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-3" />
                        </motion.span>
                      )}
                    </motion.button>
                  )
                })}
              </AnimatePresence>
            </div>
            <p className="text-xs text-muted-foreground">{LOGOS.length} marks · {visibleLogos.length} shown</p>

            <ColorPicker label="Primary colour" value={logoColor} onChange={setLogoColor} />
            <ColorPicker label="Secondary colour" value={logoSecondary} onChange={setLogoSecondary} />
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="philosophy" {...slide} className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground text-pretty">Your philosophy shapes every bike you build and how the press reads your brand. It can never be changed.</p>
            <OptionGrid options={(Object.keys(PHILOSOPHIES) as Philosophy[]).map((id) => ({ id, name: PHILOSOPHIES[id].name, description: PHILOSOPHIES[id].description, meta: PHILOSOPHIES[id].bonus }))} value={philosophy} onChange={setPhilosophy} />
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="difficulty" {...slide} className="flex flex-col gap-4">
            <div className="grid gap-2">
              {DIFFICULTIES.map((d) => (
                <button key={d.id} type="button" aria-pressed={difficulty === d.id} onClick={() => { sfx.tap(); setDifficulty(d.id) }} className={cn('flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors', difficulty === d.id ? 'border-primary bg-primary/10' : 'border-border bg-surface')}>
                  <div className="flex flex-col">
                    <span className="font-heading text-lg font-bold uppercase tracking-wide">{d.name}</span>
                    <span className="text-xs leading-relaxed text-muted-foreground">{d.description}</span>
                  </div>
                  <span className="shrink-0 font-heading text-xl font-bold tabular-nums text-accent">{d.cash}</span>
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <h2 className="mb-2 font-heading text-lg font-bold uppercase tracking-wide">Articles of incorporation</h2>
              <dl className="grid grid-cols-2 gap-y-1 text-sm">
                <dt className="text-muted-foreground">Company</dt>
                <dd className="text-right font-semibold">{name.trim()}</dd>
                <dt className="text-muted-foreground">Country</dt>
                <dd className="text-right font-semibold">{country}</dd>
                <dt className="text-muted-foreground">Philosophy</dt>
                <dd className="text-right font-semibold">{PHILOSOPHIES[philosophy].name}</dd>
                <dt className="text-muted-foreground">Mark</dt>
                <dd className="text-right font-semibold">{LOGOS[logoShape].name}</dd>
                <dt className="text-muted-foreground">Starts</dt>
                <dd className="text-right font-semibold">January 1960</dd>
              </dl>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-auto flex gap-2 pt-4">
        {step < STEPS.length - 1 ? (
          <GButton size="lg" block disabled={!canNext} onClick={next} silent>
            Continue
          </GButton>
        ) : (
          <GButton size="lg" block onClick={finish} silent>
            Found {name.trim() || 'Company'}
          </GButton>
        )}
      </div>
    </main>
  )
}

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  const named = LOGO_COLORS.find((c) => c.hex.toLowerCase() === value.toLowerCase())
  return (
    <div className="flex flex-col gap-2">
      <span className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
        {label}
        <span className="font-mono normal-case text-foreground/80">{named?.name ?? value}</span>
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {LOGO_COLORS.map((c) => {
          const on = c.hex.toLowerCase() === value.toLowerCase()
          return (
            <motion.button key={c.hex} whileTap={{ scale: 0.9 }} type="button" aria-label={c.name} aria-pressed={on} onClick={() => { sfx.tap(); onChange(c.hex) }} className={cn('relative size-8 rounded-full border-2 transition-transform', on ? 'scale-110 border-foreground' : 'border-transparent')} style={{ backgroundColor: c.hex, boxShadow: on ? `0 0 0 3px ${c.hex}55` : undefined }} />
          )
        })}
        <label className="relative inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-dashed border-muted-foreground/60 text-muted-foreground transition-colors hover:text-foreground" title="Custom colour">
          <Pipette className="size-4" />
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" aria-label={`Custom ${label.toLowerCase()}`} />
        </label>
      </div>
    </div>
  )
}
