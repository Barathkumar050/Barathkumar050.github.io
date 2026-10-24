'use client'

import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useMotionValue, useSpring, useTransform, type Variants } from 'motion/react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { ArrowLeft, Gamepad2 } from 'lucide-react'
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
  const accentText = project.accent === 'amber' ? 'text-accent' : 'text-primary'
  const glow = project.accent === 'amber' ? 'var(--amber)' : 'var(--cyan)'

  return (
    <header className="relative overflow-hidden pt-28 pb-14 md:pt-36 md:pb-20">
      {/* Ambient wash derived from the key art, kept behind a heavy fade so text never fights it */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <Image
          src={project.cover}
          alt=""
          fill
          sizes="100vw"
          priority
          className="scale-125 object-cover opacity-[0.22] blur-2xl saturate-150"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/80 to-background" />
        <div className="bg-grid-fine mask-fade-b absolute inset-0 opacity-40" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-5 md:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <motion.div
          variants={container}
          initial={reduce ? false : 'hidden'}
          animate="show"
          className="flex flex-col gap-6"
        >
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
            <Tag emphasis={project.category === 'Shipped'}>{project.category}</Tag>
            <Tag>{project.genre}</Tag>
            <Tag>{project.engine}</Tag>
          </motion.div>

          <div className="flex flex-col gap-3">
            <motion.p variants={item} className={cn('font-mono text-xs uppercase tracking-[0.25em]', accentText)}>
              {project.subtitle}
            </motion.p>
            <motion.h1
              variants={item}
              className="max-w-3xl font-display text-4xl leading-[0.95] font-bold tracking-[-0.03em] text-balance sm:text-5xl md:text-6xl xl:text-7xl"
            >
              {project.title}
            </motion.h1>
            <motion.p variants={item} className="max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
              {project.tagline}
            </motion.p>
          </div>

          <motion.div variants={item} className="flex flex-wrap gap-3 pt-1">
            {project.playUrl && (
              <a
                href={project.playUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 font-display text-sm font-semibold tracking-tight text-primary-foreground transition-[box-shadow,transform] duration-300 hover:shadow-[0_0_28px_-6px_var(--cyan)] active:scale-[0.98]"
              >
                <Gamepad2 className="size-4 transition-transform duration-300 group-hover:rotate-[-8deg]" aria-hidden />
                {project.playLabel}
              </a>
            )}
            {gddReader}
          </motion.div>
        </motion.div>

        <KeyArt project={project} glow={glow} reduce={!!reduce} />
      </div>
    </header>
  )
}

function KeyArt({ project, glow, reduce }: { project: Project; glow: string; reduce: boolean }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 140, damping: 22 })
  const sy = useSpring(my, { stiffness: 140, damping: 22 })
  const rotateX = useTransform(sy, [-0.5, 0.5], [5, -5])
  const rotateY = useTransform(sx, [-0.5, 0.5], [-7, 7])
  const shineX = useTransform(sx, [-0.5, 0.5], ['20%', '80%'])
  const shineY = useTransform(sy, [-0.5, 0.5], ['20%', '80%'])
  const shine = useTransform(
    [shineX, shineY],
    ([x, y]) => `radial-gradient(520px circle at ${x} ${y}, rgba(255,255,255,0.55), transparent 60%)`,
  )

  return (
    <motion.figure
      initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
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
        style={{ rotateX: reduce ? 0 : rotateX, rotateY: reduce ? 0 : rotateY, boxShadow: `0 30px 80px -30px color-mix(in oklab, ${glow} 45%, transparent)` }}
        className="corner-marks relative aspect-video overflow-hidden rounded-xl border border-border bg-card will-change-transform"
      >
        <Image
          src={project.cover}
          alt={`${project.title} key art`}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        {!reduce && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-60 mix-blend-soft-light"
            style={{ background: shine }}
          />
        )}
        <div className="scanline pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      </motion.div>
      <figcaption className="flex items-center justify-between gap-3 px-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="size-1.5 rounded-full" style={{ background: glow, boxShadow: `0 0 8px ${glow}` }} aria-hidden />
          Key art
        </span>
        <span>{project.platforms.join(' · ')}</span>
      </figcaption>
    </motion.figure>
  )
}

function Tag({ children, emphasis }: { children: ReactNode; emphasis?: boolean }) {
  return (
    <span
      className={cn(
        'rounded-sm px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em]',
        emphasis ? 'bg-accent text-accent-foreground' : 'border border-border bg-surface/80 text-muted-foreground',
      )}
    >
      {children}
    </span>
  )
}
