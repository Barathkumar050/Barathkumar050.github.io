'use client'

import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useMotionValue, useSpring, useTransform, type Variants } from 'motion/react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { ArrowLeft, Gamepad2 } from 'lucide-react'
import { Magnetic } from '@/components/magnetic'
import { StoreStats } from '@/components/work/store-stats'
import { cn } from '@/lib/utils'
import type { Project } from '@/lib/portfolio-data'

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}

export function ProjectHero({ project, gddReader }: { project: Project; gddReader?: ReactNode }) {
  const reduce = useReducedMotion()
  const p2 = project.accent === 'p2'

  return (
    <header className="relative overflow-hidden pt-28 pb-14 md:pt-36 md:pb-20">
      <div className="bg-grid mask-fade-b pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="ambient-glow pointer-events-none absolute -top-24 right-0 h-[520px] w-[820px] translate-x-1/4 rounded-full"
        style={{ ['--glow' as string]: p2 ? 'var(--p2)' : 'var(--p1)' }}
        aria-hidden
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <motion.div variants={container} initial={reduce ? false : 'hidden'} animate="show" className="flex flex-col gap-6">
          <motion.div variants={item}>
            <Link
              href="/work"
              className="group inline-flex w-fit items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />
              Back to library
            </Link>
          </motion.div>

          <motion.div variants={item} className="flex flex-wrap items-center gap-2">
            <Tag emphasis={project.category === 'Shipped'} tone={project.accent}>
              {project.category}
            </Tag>
            <Tag>{project.genre}</Tag>
            <Tag>{project.engine}</Tag>
          </motion.div>

          <div className="flex flex-col gap-3">
            <motion.p variants={item} className={cn('font-mono text-xs font-bold uppercase tracking-[0.25em]', p2 ? 'text-p2' : 'text-p1')}>
              {project.subtitle}
            </motion.p>
            <motion.h1
              variants={item}
              className="max-w-3xl font-display text-4xl leading-[0.95] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl md:text-6xl xl:text-7xl"
            >
              {project.title}
            </motion.h1>
            <motion.p variants={item} className="max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
              {project.tagline}
            </motion.p>
          </div>

          {project.store && (
            <motion.div variants={item}>
              <StoreStats store={project.store} accent={project.accent} />
            </motion.div>
          )}

          <motion.div variants={item} className="flex flex-wrap gap-4 pt-1">
            {project.playUrl && (
              <Magnetic>
                <a href={project.playUrl} target="_blank" rel="noopener noreferrer" className={cn('btn group', p2 ? 'btn-p2' : 'btn-primary')}>
                  <Gamepad2 className="size-4 transition-transform duration-300 group-hover:rotate-[-10deg]" aria-hidden />
                  {project.playLabel}
                </a>
              </Magnetic>
            )}
            {gddReader && <Magnetic>{gddReader}</Magnetic>}
          </motion.div>
        </motion.div>

        <KeyArt project={project} reduce={!!reduce} />
      </div>
    </header>
  )
}

function KeyArt({ project, reduce }: { project: Project; reduce: boolean }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 140, damping: 22 })
  const sy = useSpring(my, { stiffness: 140, damping: 22 })
  const rotateX = useTransform(sy, [-0.5, 0.5], [6, -6])
  const rotateY = useTransform(sx, [-0.5, 0.5], [-8, 8])
  const shineX = useTransform(sx, [-0.5, 0.5], ['20%', '80%'])
  const shineY = useTransform(sy, [-0.5, 0.5], ['20%', '80%'])
  const shine = useTransform([shineX, shineY], ([x, y]) => `radial-gradient(520px circle at ${x} ${y}, rgba(255,255,255,0.5), transparent 60%)`)

  return (
    <motion.figure
      initial={reduce ? false : { opacity: 0, y: 28, rotate: 3 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-3"
      style={{ perspective: 1400 }}
    >
      <motion.div
        onMouseMove={(e) => {
          if (reduce) return
          const r = e.currentTarget.getBoundingClientRect()
          mx.set((e.clientX - r.left) / r.width - 0.5)
          my.set((e.clientY - r.top) / r.height - 0.5)
        }}
        onMouseLeave={() => {
          mx.set(0)
          my.set(0)
        }}
        style={{ rotateX: reduce ? 0 : rotateX, rotateY: reduce ? 0 : rotateY }}
        className="relative aspect-video overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-[8px_8px_0_var(--ink)] will-change-transform"
      >
        <Image src={project.cover} alt={`${project.title} key art`} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        {!reduce && <motion.div aria-hidden className="pointer-events-none absolute inset-0 opacity-50 mix-blend-soft-light" style={{ background: shine }} />}
      </motion.div>
      <figcaption className="flex items-center justify-between gap-3 px-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className={cn('size-2 rounded-full border border-ink', project.accent === 'p2' ? 'bg-p2' : 'bg-p1')} aria-hidden />
          Key art
        </span>
        <span>{project.platforms.join(' · ')}</span>
      </figcaption>
    </motion.figure>
  )
}

function Tag({ children, emphasis, tone = 'p1' }: { children: ReactNode; emphasis?: boolean; tone?: 'p1' | 'p2' }) {
  return (
    <span className={cn('sticker', emphasis ? (tone === 'p2' ? 'bg-p2 text-p2-foreground' : 'bg-p1 text-p1-foreground') : 'bg-card text-foreground')}>
      {children}
    </span>
  )
}
