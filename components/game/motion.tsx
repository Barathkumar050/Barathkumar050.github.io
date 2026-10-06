'use client'

import { animate, motion, useMotionValue, useReducedMotion, useTransform, type HTMLMotionProps } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export const EASE = [0.2, 0.8, 0.2, 1] as const
export const SPRING = { type: 'spring', stiffness: 380, damping: 30, mass: 0.8 } as const

export function AnimatedNumber({ value, format, className }: { value: number; format?: (n: number) => string; className?: string }) {
  const mv = useMotionValue(value)
  const reduced = useReducedMotion()
  const first = useRef(true)
  const text = useTransform(mv, (v) => (format ? format(v) : Math.round(v).toLocaleString()))
  useEffect(() => {
    if (first.current || reduced) {
      first.current = false
      mv.set(value)
      return
    }
    const controls = animate(mv, value, { duration: 0.6, ease: EASE })
    return () => controls.stop()
  }, [value, mv, reduced])
  return <motion.span className={className}>{text}</motion.span>
}

export const stagger = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.045, delayChildren: 0.03 } } },
  item: { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.32, ease: EASE } } },
}

export function Stagger({ children, className, ...rest }: { children: ReactNode; className?: string } & HTMLMotionProps<'div'>) {
  return (
    <motion.div variants={stagger.container} initial="hidden" animate="show" className={className} {...rest}>
      {children}
    </motion.div>
  )
}

export function Item({ children, className, ...rest }: { children: ReactNode; className?: string } & HTMLMotionProps<'div'>) {
  return (
    <motion.div variants={stagger.item} className={className} {...rest}>
      {children}
    </motion.div>
  )
}

export function Reveal({ children, delay = 0, className, y = 10 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.34, delay, ease: EASE }} className={className}>
      {children}
    </motion.div>
  )
}

export function Pressable({ children, className, ...rest }: HTMLMotionProps<'button'>) {
  return (
    <motion.button whileTap={{ scale: 0.97 }} transition={{ duration: 0.12 }} className={className} {...rest}>
      {children}
    </motion.button>
  )
}

export function PulseDot({ className }: { className?: string }) {
  return (
    <span className={cn('relative inline-block size-2 shrink-0 rounded-full', className)} aria-hidden="true">
      <motion.span className="absolute inset-0 rounded-full bg-inherit" animate={{ scale: [1, 2.4], opacity: [0.6, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }} />
    </span>
  )
}
