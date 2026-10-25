'use client'

import { useEffect, useState } from 'react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

const CHAR_MS = 18

export function TypedLog({ text }: { text: string }) {
  const reduce = useReducedMotion()
  // Always start at 0: the server can't know the reduced-motion setting, so the first
  // client render must match it. The effect below fills the text in instantly when needed.
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (reduce) {
      setCount(text.length)
      return
    }
    setCount(0)
    const id = window.setInterval(() => {
      setCount((c) => {
        if (c >= text.length) {
          window.clearInterval(id)
          return c
        }
        return c + 1
      })
    }, CHAR_MS)
    return () => window.clearInterval(id)
  }, [text, reduce])

  return (
    <p className="flex flex-1 items-baseline gap-2 font-mono text-[13px] leading-snug tracking-tight">
      <span className="font-bold text-p1" aria-hidden>
        {'>'}
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {text}
      </span>
      <span aria-hidden className="text-pretty">
        {text.slice(0, count)}
        <span className="caret-blink ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.15em] bg-ink" />
      </span>
    </p>
  )
}
