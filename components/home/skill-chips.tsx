'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { skills } from '@/lib/portfolio-data'

const total = skills.reduce((n, g) => n + g.items.length, 0)

/** Skills as an equippable loadout: tap a chip to slot it. */
export function SkillChips() {
  const [equipped, setEquipped] = useState<Set<string>>(new Set())

  const toggle = (s: string) =>
    setEquipped((prev) => {
      const next = new Set(prev)
      if (next.has(s)) next.delete(s)
      else next.add(s)
      return next
    })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4 rounded-xl border-2 border-ink bg-card px-4 py-3 shadow-[3px_3px_0_var(--ink)]">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
          Tap to equip ·{' '}
          <span className="font-bold text-foreground tabular-nums" aria-live="polite">
            {equipped.size} / {total}
          </span>{' '}
          slotted
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEquipped(new Set(skills.flatMap((g) => g.items)))}
            className="rounded-full border-2 border-ink bg-p1 px-3 py-1 font-display text-xs font-bold text-p1-foreground transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Equip all
          </button>
          <button
            type="button"
            onClick={() => setEquipped(new Set())}
            disabled={equipped.size === 0}
            className="rounded-full border-2 border-ink bg-card px-3 py-1 font-display text-xs font-bold transition-transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-40"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="flex flex-col divide-y-2 divide-ink border-y-2 border-ink">
        {skills.map((group) => (
          <div key={group.group} className="grid gap-4 py-6 sm:grid-cols-[150px_1fr]">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-foreground">{group.group}</h3>
            <ul className="flex flex-wrap gap-2.5">
              {group.items.map((s) => {
                const on = equipped.has(s)
                return (
                  <li key={s}>
                    <motion.button
                      type="button"
                      onClick={() => toggle(s)}
                      aria-pressed={on}
                      whileHover={{ y: -3, rotate: -1.5 }}
                      whileTap={{ scale: 0.92 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-medium transition-colors duration-200',
                        on ? 'bg-ink text-background shadow-[2px_2px_0_var(--p1)]' : 'bg-card text-foreground shadow-[2px_2px_0_var(--ink)] hover:bg-secondary',
                      )}
                    >
                      <motion.span
                        initial={false}
                        animate={{ width: on ? 14 : 0, opacity: on ? 1 : 0, marginRight: on ? 2 : -4 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center overflow-hidden"
                        aria-hidden
                      >
                        <Check className="size-3.5 text-p1" strokeWidth={3} />
                      </motion.span>
                      {s}
                    </motion.button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
