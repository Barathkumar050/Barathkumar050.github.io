'use client'

import { useGame, type Screen } from '@/lib/game/store'
import { GButton } from './ui'
import { X } from 'lucide-react'

const STEPS: { title: string; body: string; cta: string; screen: Screen }[] = [
  {
    title: 'Welcome to the workshop',
    body: 'It is January 1960. You have a small team, a little cash, and a lot of ambition. Every month costs money, so let us get a bike on sale quickly.',
    cta: 'Show me around',
    screen: 'home',
  },
  {
    title: 'Research your first technology',
    body: 'Open R&D and start a research project. Research points accumulate from your engineers each month. Early engine tech unlocks better layouts and parts.',
    cta: 'Go to R&D',
    screen: 'research',
  },
  {
    title: 'Design an engine',
    body: 'In Design, create an engine. Bore, stroke and compression decide power and reliability. Keep it simple for your first bike — a reliable single sells.',
    cta: 'Open the Engine Designer',
    screen: 'design',
  },
  {
    title: 'Design a motorcycle',
    body: 'Now wrap your engine in a chassis. Pick a category the market wants, choose parts you can afford, pick a paint colour and preview it in 3D.',
    cta: 'Open the Bike Designer',
    screen: 'design',
  },
  {
    title: 'Set a price and start production',
    body: 'When the prototype is finished, set a price near the suggested fair price and assign it to a production line in the Factory.',
    cta: 'Go to the Factory',
    screen: 'factory',
  },
  {
    title: 'Watch the market',
    body: 'Press play and watch sales roll in. Read reviews, compare rivals in Market, and reinvest profits into research and marketing. Good luck.',
    cta: 'Start building',
    screen: 'market',
  },
]

export function Tutorial() {
  const step = useGame((s) => s.game?.tutorialStep ?? 99)
  const setScreen = useGame((s) => s.setScreen)
  const advance = useGame((s) => s.advanceTutorial)
  const dismiss = useGame((s) => s.dismissTutorial)
  const info = STEPS[step]
  if (!info) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-40 flex justify-center px-4">
      <div className="pointer-events-auto toast-enter w-full max-w-md rounded-2xl border border-primary/40 bg-popover p-4 shadow-2xl">
        <div className="mb-1 flex items-start justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-widest text-primary">
              Tutorial {step + 1}/{STEPS.length}
            </span>
            <h3 className="font-heading text-lg font-bold uppercase tracking-wide">{info.title}</h3>
          </div>
          <button type="button" aria-label="Skip tutorial" onClick={dismiss} className="rounded-md p-1 text-muted-foreground hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
        <p className="mb-3 text-sm leading-relaxed text-muted-foreground text-pretty">{info.body}</p>
        <GButton
          size="sm"
          block
          onClick={() => {
            setScreen(info.screen)
            if (step === 0 || step === 5) advance()
          }}
        >
          {info.cta}
        </GButton>
      </div>
    </div>
  )
}
