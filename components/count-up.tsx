'use client'

import { useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'motion/react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

/** Animates the leading number in a stat like "69+" or "4.5k" while preserving prefix/suffix text. */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const reduce = useReducedMotion()
  const match = value.match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/)
  const numeric = match?.[2]
  const [animated, setAnimated] = useState('0')

  useEffect(() => {
    if (!numeric || reduce || !inView) return
    const target = Number(numeric)
    const decimals = numeric.includes('.') ? numeric.split('.')[1].length : 0
    const controls = animate(0, target, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setAnimated(v.toFixed(decimals)),
      onComplete: () => setAnimated(numeric),
    })
    return () => controls.stop()
  }, [inView, reduce, numeric])

  const display = reduce ? numeric : animated

  if (!match) return <span className={className}>{value}</span>
  return (
    <span ref={ref} className={className}>
      {match[1]}
      <span className="tabular-nums" data-count-final={numeric}>
        {display}
      </span>
      {match[3]}
    </span>
  )
}
