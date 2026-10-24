'use client'

import Link from 'next/link'
import { motion, useReducedMotion, type Variants } from 'motion/react'
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import { SystemsMap } from '@/components/hero/systems-map'
import { profile, projects } from '@/lib/portfolio-data'

const shipped = projects.filter((p) => p.category === 'Shipped').length
const engines = Array.from(new Set(projects.map((p) => p.engine.split(' ')[0]))).length

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}

export function Hero() {
  const reduce = useReducedMotion()
  return (
    <section className="relative overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24" aria-labelledby="hero-title">
      <div className="bg-grid mask-fade-b pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, color-mix(in oklab, var(--cyan) 18%, transparent), transparent)' }}
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-8">
        <motion.div
          variants={container}
          initial={reduce ? false : 'hidden'}
          animate="show"
          className="flex flex-col gap-7"
        >
          <motion.p variants={item} className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            <span className="flex size-2 rounded-full bg-primary shadow-[0_0_10px_var(--cyan)]" aria-hidden />
            Open to game design roles
            <span className="hidden h-px w-8 bg-border sm:block" aria-hidden />
            <span className="hidden items-center gap-1 sm:flex">
              <MapPin className="size-3" aria-hidden />
              {profile.location.split(',')[0]}
            </span>
          </motion.p>

          <motion.h1
            id="hero-title"
            variants={item}
            className="font-display text-5xl leading-[0.95] font-bold tracking-[-0.03em] text-balance sm:text-6xl md:text-7xl xl:text-[5.5rem]"
          >
            Systems players can read.{' '}
            <br className="hidden sm:block" />
            <span className="text-glow-cyan text-primary">Progression</span> they can feel.
          </motion.h1>

          <motion.p variants={item} className="max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            {profile.name} is a game designer from Bangalore who ships. Five released titles across web and
            Android, from an eight-decade motorcycle industry sim to mobile escape rooms, built on core loops,
            puzzle chains and documentation that survives contact with a team.
          </motion.p>

          <motion.div variants={item} className="flex flex-wrap items-center gap-3">
            <Link
              href="/work"
              className="group inline-flex h-12 items-center gap-2 rounded-md bg-primary px-5 font-display text-sm font-semibold tracking-tight text-primary-foreground transition-[box-shadow,transform] hover:shadow-[0_0_28px_-6px_var(--cyan)] active:scale-[0.98]"
            >
              Explore the work
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-md border border-border bg-surface/60 px-5 font-display text-sm font-semibold tracking-tight text-foreground backdrop-blur transition-colors hover:border-primary/50"
            >
              Resume
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </motion.div>

          <motion.dl variants={item} className="grid max-w-lg grid-cols-3 divide-x divide-border border-y border-border">
            <Stat value={String(shipped).padStart(2, '0')} label="Shipped titles" />
            <Stat value={String(projects.length).padStart(2, '0')} label="Projects total" />
            <Stat value={String(engines).padStart(2, '0')} label="Engines" />
          </motion.dl>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-md lg:max-w-none"
        >
          <div className="animate-drift">
            <SystemsMap />
          </div>
          <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Hover a node · core loop from Motorcycle Company Tycoon
          </p>
        </motion.div>
      </div>
    </section>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col gap-1 py-4 pr-4 pl-4 first:pl-0">
      <dt className="order-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</dt>
      <dd className="order-1 font-display text-3xl font-semibold tracking-tight md:text-4xl">{value}</dd>
    </div>
  )
}
