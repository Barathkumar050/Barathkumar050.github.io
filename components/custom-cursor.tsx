'use client'

import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'

const INTERACTIVE = 'a, button, [role="button"], [role="slider"], input, select, textarea, label, summary'

type Mode = 'idle' | 'hover' | 'press'

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const [mode, setMode] = useState<Mode>('idle')
  const [visible, setVisible] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 380, damping: 32, mass: 0.6 })
  const ringY = useSpring(y, { stiffness: 380, damping: 32, mass: 0.6 })

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)')
    const update = () => setEnabled(fine.matches)
    update()
    fine.addEventListener('change', update)
    return () => fine.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    root.classList.add('has-custom-cursor')

    let hovering = false
    let pressing = false
    const sync = () => setMode(pressing ? 'press' : hovering ? 'hover' : 'idle')

    const onMove = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const next = !!(e.target as Element | null)?.closest?.(INTERACTIVE)
      if (next !== hovering) {
        hovering = next
        sync()
      }
    }
    const onDown = () => {
      pressing = true
      sync()
    }
    const onUp = () => {
      pressing = false
      sync()
    }
    const onLeave = () => setVisible(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.addEventListener('pointerleave', onLeave)
    return () => {
      root.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const ringScale = mode === 'hover' ? 1.6 : mode === 'press' ? 0.75 : 1
  const dotScale = mode === 'hover' ? 0.5 : mode === 'press' ? 1.4 : 1

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[200] mix-blend-difference">
      <motion.div
        className="absolute top-0 left-0 -mt-5 -ml-5 size-10 rounded-full border-2 border-cursor"
        style={{ x: ringX, y: ringY }}
        animate={{ scale: ringScale, opacity: visible ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      >
        <motion.span
          className="absolute inset-0 rounded-full bg-cursor"
          animate={{ opacity: mode === 'hover' ? 0.18 : 0 }}
          transition={{ duration: 0.2 }}
        />
      </motion.div>
      <motion.div
        className="absolute top-0 left-0 -mt-1.5 -ml-1.5 size-3 rounded-full bg-cursor"
        style={{ x, y }}
        animate={{ scale: dotScale, opacity: visible ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 520, damping: 28 }}
      />
    </div>
  )
}
