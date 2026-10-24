'use client'

import Link from 'next/link'
import { motion, type Variants } from 'motion/react'
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { LoopPlayground } from '@/components/hero/loop-playground'
import { Magnetic } from '@/components/magnetic'
import { CountUp } from '@/components/count-up'
import { profile, projects } from '@/lib/portfolio-data'

const shipped = projects.filter((p) => p.category === 'Shipped').length
const engines = Array.from(new Set(projects.map((p) => p.engine.split(' ')[0]))).length

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}
const word: Variants = {
  hidden: { y: '110%', rotate: 4 },
  show: { y: 0, rotate: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } },
}

const line1 = ['Loops', 'worth', 'repeating.']
const line2 = ['Games', 'worth', 'finishing.']
const highlighted = 'finishing.'

export function Hero() {
  const reduce = useReducedMotion()

  return (
    <section className="relative overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24" aria-labelledby="hero-title">
      <div className="bg-grid mask-fade-b pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="ambient-glow pointer-events-none absolute -top-32 right-0 h-[560px] w-[900px] translate-x-1/4 rounded-full"
        aria-hidden
      />
      <div
        className="ambient-glow pointer-events-none absolute -bottom-40 -left-40 h-[460px] w-[700px] rounded-full"
        style={{ ['--glow' as string]: 'var(--p2)' }}
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10">
        <motion.div variants={container} initial={reduce ? false : 'hidden'} animate="show" className="flex flex-col gap-7">
          <motion.p variants={item} className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            <span className="sticker bg-card text-foreground">
              <span className="relative flex size-2" aria-hidden>
                <span className="animate-pulse-ring absolute inset-0 rounded-full bg-p1" />
                <span className="relative size-2 rounded-full bg-p1" />
              </span>
              Open to game design roles
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="size-3" aria-hidden />
              {profile.location.split(',')[0]}
            </span>
          </motion.p>

          <h1
            id="hero-title"
            className="font-display text-[2.75rem] leading-[0.95] font-extrabold tracking-[-0.04em] sm:text-5xl md:text-6xl xl:text-7xl"
          >
            <span className="block">
              {line1.map((w) => (
                <Word key={w} reduce={!!reduce}>
                  {w}
                </Word>
              ))}
            </span>
            <span className="block">
              {line2.map((w) => (
                <Word key={w} reduce={!!reduce}>
                  {w === highlighted ? <span className="marker">{w}</span> : w}
                </Word>
              ))}
            </span>
          </h1>

          <motion.p variants={item} className="max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            {profile.name} is a game designer from Bangalore who ships. Five released titles across web and Android,
            from an eight-decade motorcycle industry sim to mobile escape rooms, built on core loops, puzzle chains and
            documentation that survives contact with a team.
          </motion.p>

          <motion.div variants={item} className="flex flex-wrap items-center gap-4">
            <Magnetic>
              <Link href="/work" className="btn btn-primary group">
                Explore the work
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
            </Magnetic>
            <Magnetic>
              <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost group">
                Resume
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </a>
            </Magnetic>
          </motion.div>

          <motion.dl variants={item} className="grid max-w-lg grid-cols-3 gap-3">
            <Stat value={String(shipped)} label="Shipped titles" />
            <Stat value={String(projects.length)} label="Projects total" />
            <Stat value={String(engines)} label="Engines" />
          </motion.dl>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30, rotate: 2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-xl lg:max-w-none"
        >
          <LoopPlayground />
          <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Click the buttons · a working slice of the Motorcycle Company Tycoon economy
          </p>
        </motion.div>
      </div>
    </section>
  )
}

function Word({ children, reduce }: { children: React.ReactNode; reduce: boolean }) {
  return (
    <>
      <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
        <motion.span variants={word} initial={reduce ? false : 'hidden'} animate="show" className="inline-block origin-bottom-left">
          {children}
        </motion.span>
      </span>{' '}
    </>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border-2 border-ink bg-card px-4 py-3 shadow-[3px_3px_0_var(--ink)]">
      <dt className="order-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</dt>
      <dd className="order-1 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
        <CountUp value={value} />
      </dd>
    </div>
  )
}
